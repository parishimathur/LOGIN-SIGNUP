const nodemailer = require("nodemailer");

const sendMail = async (email, otp) => {

    try {
        const emailUser = process.env.EMAIL_USER;
        const emailPass = process.env.EMAIL_PASS;
        const emailService = process.env.EMAIL_SERVICE || "gmail";

        if (!emailUser || !emailPass) {
            console.log(`DEV OTP for ${email}: ${otp}`);
            return true;
        }

        const transporter = nodemailer.createTransport({
            service: emailService,

            auth: {

                user: emailUser,

                pass: emailPass
            }

        });


        await transporter.sendMail({

            from: emailUser,

            to: email,

            subject: "OTP Verification",

            text: `Your OTP is ${otp}`

        });

        return true;

    }

    catch (error) {

        console.error(error);

        return false;
    }

}

module.exports = sendMail;
