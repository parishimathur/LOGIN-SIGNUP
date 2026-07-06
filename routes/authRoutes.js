const express = require("express");

const router = express.Router();
const {validateSignup,validateOtp,validateLogin,validateForgotPasswordEmail,validateResetPassword} = require("../middlewares/validation");

const authController = require("../controllers/authControllers");

router.post("/signup", validateSignup, authController.signup);
router.post("/login", validateLogin, authController.login);
router.post("/forgot-password/send-otp", validateForgotPasswordEmail, authController.sendForgotPasswordOtp);

router.post("/forgot-password/reset", validateResetPassword, authController.resetForgotPassword);
router.post("/forgot-password/verify-otp",validateOtp,authController.verifyForgotPasswordOtp);
router.post("/logout",authController.logout);

module.exports = router; 
