
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../models");
const generateOtp = require("../helpers/otpGenerator");
const sendMail = require("../helpers/sendMail");

const User = db.users;
const OtpVerification = db.otpVerification;

const OTP_EXPIRY_MS = 60 * 1000;

class AuthServices {

    async signup(data) {
        const fullName = data.fullName.trim();
        const username = data.username.trim();
        const email = data.email.trim().toLowerCase();
        const password = data.password;

        const existingEmail = await User.findOne({ where: { email } });

        if (existingEmail) {
            return {
                status: 409,
                message: "Email already exists. Please login instead"
            };
        }

        const existingUsername = await User.findOne({ where: { username } });

        if (existingUsername) {
            return {
                status: 409,
                message: "Username already exists"
            };
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            fullName,
            username,
            email,
            password: hashedPassword
        });

        const token = this.createToken(user);

        return {
            status: 200,
            message: "Signup successful",
            token,
            apiData: this.publicUser(user)
        };
    }


    async login(data) {
        const username = data.username.trim();
        const password = data.password;

        const user = await User.findOne({ where: { username } });

        if (!user) {
            return {
                status: 401,
                message: "Invalid username or password"
            };
        }

        const passwordMatches = await bcrypt.compare(password, user.password);

        if (!passwordMatches) {
            return {
                status: 401,
                message: "Invalid username or password"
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

        const otp = generateOtp();
        const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

        await OtpVerification.destroy({ where: { email } });

        await OtpVerification.create({
            email,
            otp,
            expiresAt
        });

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

        await otpResult.user.update({
            password: hashedPassword
        });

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
            email: user.email
        };
    }


    async logout() {

    try {

        return {
            status: 200,
            message: "Logout Successful"
        };

    } catch (error) {

        console.error(error);
        throw error;

    }

}

async profile(user) {
    try {
        const userData = await User.findOne({
            where: {
                id: user.id},
            attributes: [
                "fullName",
                "email"
            ]
        });
        if (!userData) {
            return {
                status: 404,
                message: "User not found"
            };
        }
        return {
            status: 200,
            message: "Profile fetched successfully",
            apiData: userData
        };
    } catch (error) {
        console.log(error);
        return {
            status: 500,
            message: error.message
        };
    }}

    async changePassword(user, data) {
    try {
        const {
            oldPassword,
            newPassword
        } = data;
        const existingUser = await User.findOne({
            where: {
                id: user.id
            }
        });
        if (!existingUser) {
            return {
                status: 404,
                message: "User not found"
            };
        }
        const isMatch = await bcrypt.compare(
            oldPassword,
            existingUser.password
        );
        if (!isMatch) {
            return {
                status: 400,
                message: "Old password is incorrect"
            };
        }
        const samePassword = await bcrypt.compare(
            newPassword,
            existingUser.password
        );
        if (samePassword) {
            return {
                status: 400,
                message: "New password cannot be same as old password"
            };
        }
        const hashedPassword = await bcrypt.hash(
            newPassword,
            10
        );
        await existingUser.update({
            password: hashedPassword
        });
        return {
            status: 200,
            message: "Password changed successfully"
        };
    }catch (error) {
        console.log(error);
        return {
            status: 500,
            message: error.message
        };
    }}
}
module.exports = new AuthServices();

