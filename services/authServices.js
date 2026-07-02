const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../models");
const generateOtp = require("../helpers/otpGenerator");
const sendMail = require("../helpers/sendMail");

const User = db.users;
const OtpVerification = db.otpVerification;
const { Op } = db.Sequelize;

const OTP_EXPIRY_MS = 60 * 1000;

class AuthServices {
    async signup(data) {
        const fullName = data.fullName.trim();
        const username = data.username.trim();
        const email = data.email.trim().toLowerCase();
        const password = data.password;

        const existingEmail = await User.findOne({ where: { email } });

        if (existingEmail && existingEmail.isVerified) {
            return {
                status: 409,
                message: "Email already exists. Please login instead"
            };
        }

        const existingUsername = await User.findOne({ where: { username } });

        if (existingUsername && existingUsername.email !== email) {
            return {
                status: 409,
                message: "Username already exists"
            };
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const userPayload = {
            fullName,
            username,
            email,
            password: hashedPassword,
            isVerified: false
        };

        let user = existingEmail;

        if (user) {
            await user.update(userPayload);
        } else {
            user = await User.create(userPayload);
        }

        const otp = generateOtp();
        const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

        await OtpVerification.destroy({ where: { email } });
        await OtpVerification.create({ email, otp, expiresAt });

        const mailSent = await sendMail(email, otp);

        if (!mailSent) {
            await OtpVerification.destroy({ where: { email } });

            if (!existingEmail) {
                await User.destroy({ where: { id: user.id } });
            }

            return {
                status: 500,
                message: "Unable to send OTP. Please try again"
            };
        }

        return {
            status: 200,
            message: "OTP sent to email. Please verify within 1 minute",
            apiData: {
                userId: user.id,
                email,
                otpExpiresInSeconds: 60
            }
        };
    }

    async verifyOtp(data) {
        const email = data.email.trim().toLowerCase();
        const otp = data.otp.trim();

        const otpRecord = await OtpVerification.findOne({ where: { email } });

        if (!otpRecord) {
            return {
                status: 400,
                message: "OTP not found. Please signup again"
            };
        }

        if (new Date(otpRecord.expiresAt).getTime() < Date.now()) {
            await OtpVerification.destroy({ where: { email } });

            return {
                status: 400,
                message: "OTP expired. Please submit signup again to get a new OTP"
            };
        }

        if (otpRecord.otp !== otp) {
            return {
                status: 400,
                message: "Invalid OTP"
            };
        }

        const user = await User.findOne({ where: { email } });

        if (!user) {
            await OtpVerification.destroy({ where: { email } });

            return {
                status: 404,
                message: "User not found. Please signup again"
            };
        }

        await user.update({ isVerified: true });
        await OtpVerification.destroy({ where: { email } });

        const token = this.createToken(user);

        return {
            status: 200,
            message: "Signup successful. Redirecting to dashboard",
            token,
            redirectTo: "/dashboard",
            apiData: this.publicUser(user)
        };
    }

    async login(data) {
        const loginId = (data.loginId || data.email || data.username).trim();
        const emailLogin = loginId.toLowerCase();
        const password = data.password;

        const user = await User.findOne({
            where: {
                [Op.or]: [
                    { email: emailLogin },
                    { username: loginId }
                ]
            }
        });

        if (!user) {
            return {
                status: 401,
                message: "Invalid username/email or password"
            };
        }

        const passwordMatches = await bcrypt.compare(password, user.password);

        if (!passwordMatches) {
            return {
                status: 401,
                message: "Invalid username/email or password"
            };
        }

        if (!user.isVerified) {
            return {
                status: 403,
                message: "Email not verified. Please complete OTP verification"
            };
        }

        const token = this.createToken(user);

        return {
            status: 200,
            message: "Login successful. Redirecting to dashboard",
            token,
            redirectTo: "/dashboard",
            apiData: this.publicUser(user)
        };
    }

    async sendForgotPasswordOtp(data) {
        const email = data.email.trim().toLowerCase();
        const user = await User.findOne({ where: { email } });

        if (!user) {
            return {
                status: 404,
                message: "Email id is incorrect or not registered"
            };
        }

        if (!user.isVerified) {
            return {
                status: 403,
                message: "Email is not verified. Please complete signup verification first"
            };
        }

        const otp = generateOtp();
        const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

        await OtpVerification.destroy({ where: { email } });
        await OtpVerification.create({ email, otp, expiresAt });

        const mailSent = await sendMail(email, otp);

        if (!mailSent) {
            await OtpVerification.destroy({ where: { email } });

            return {
                status: 500,
                message: "Unable to send OTP. Please try again"
            };
        }

        return {
            status: 200,
            message: "OTP sent to your email. Please enter it within 1 minute",
            apiData: {
                email,
                otpExpiresInSeconds: 60
            }
        };
    }

    async verifyForgotPasswordOtp(data) {
        const email = data.email.trim().toLowerCase();
        const otp = data.otp.trim();
        const otpResult = await this.validateOtpRecord(email, otp);

        if (otpResult.status !== 200) {
            return otpResult;
        }

        return {
            status: 200,
            message: "OTP verified. You can now enter your new password",
            allowPasswordReset: true,
            apiData: {
                email
            }
        };
    }

    async resetForgotPassword(data) {
        const email = data.email.trim().toLowerCase();
        const otp = data.otp.trim();
        const password = data.password;
        const otpResult = await this.validateOtpRecord(email, otp);

        if (otpResult.status !== 200) {
            return otpResult;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await otpResult.user.update({ password: hashedPassword });
        await OtpVerification.destroy({ where: { email } });

        return {
            status: 200,
            message: "Password reset successful. Please login with your new password",
            redirectTo: "/signin"
        };
    }

    async validateOtpRecord(email, otp) {
        const user = await User.findOne({ where: { email } });

        if (!user) {
            return {
                status: 404,
                message: "Email id is incorrect or not registered"
            };
        }

        const otpRecord = await OtpVerification.findOne({ where: { email } });

        if (!otpRecord) {
            return {
                status: 400,
                message: "OTP not found. Please request a new OTP"
            };
        }

        if (new Date(otpRecord.expiresAt).getTime() < Date.now()) {
            await OtpVerification.destroy({ where: { email } });

            return {
                status: 400,
                message: "OTP expired. Please request a new OTP"
            };
        }

        if (otpRecord.otp !== otp) {
            return {
                status: 400,
                message: "Incorrect OTP. Please try again"
            };
        }

        return {
            status: 200,
            user,
            otpRecord
        };
    }

    createToken(user) {
        return jwt.sign(
            {
                id: user.id,
                email: user.email,
                username: user.username
            },
            process.env.JWT_SECRET || "dev_secret",
            { expiresIn: "1d" }
        );
    }

    publicUser(user) {
        return {
            id: user.id,
            fullName: user.fullName,
            username: user.username,
            email: user.email,
            isVerified: user.isVerified
        };
    }
}

module.exports = new AuthServices();
