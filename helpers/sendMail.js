const nodemailer = require("nodemailer");

const sendMail = async (email, otp) => {

    // DEBUG LOGS
    console.log("==================================");
    console.log("SENDMAIL FUNCTION CALLED");
    console.log("Email:", email);
    console.log("OTP:", otp);
    console.log("==================================");

    try {

        const emailUser = process.env.EMAIL_USER;
        const emailPass = process.env.EMAIL_PASS;
        const emailService = process.env.EMAIL_SERVICE || "gmail";

        // if no env variables → just print otp locally
        if (!emailUser || !emailPass) {

            console.log("No email credentials found");
            console.log(`DEV OTP for ${email}: ${otp}`);

            return true;
        }

        const transporter = nodemailer.createTransport({

            service: emailService,

            auth: {
                user: emailUser,
                pass: emailPass
            },

            // TEMPORARY TLS FIX
            tls: {
                rejectUnauthorized: false
            }

        });

        console.log("Trying to send mail...");

        await transporter.sendMail({

            from: emailUser,

            to: email,

            subject: "OTP Verification",

            text: `Your OTP is ${otp}`

        });

        console.log("Mail sent successfully");

        return true;

    } catch (error) {

        console.log("MAIL ERROR BELOW ↓↓↓");
        console.error(error);

        return false;
    }
};

module.exports = sendMail;