const authServices = require("../services/authServices");

exports.signup = async (req, res) => {
    try {
        const result = await authServices.signup(req.body);
        return res.status(result.status).json(result);
    } catch (error) {
        return res.status(500).json({
            status: 500,
            message: error.message
        });
    }
};

exports.verifyOtp = async (req, res) => {
    try {
        const result = await authServices.verifyOtp(req.body);
        return res.status(result.status).json(result);
    } catch (error) {
        return res.status(500).json({
            status: 500,
            message: error.message
        });
    }
};

exports.login = async (req, res) => {
    try {
        const result = await authServices.login(req.body);
        return res.status(result.status).json(result);
    } catch (error) {
        return res.status(500).json({
            status: 500,
            message: error.message
        });
    }
};

exports.sendForgotPasswordOtp = async (req, res) => {
    try {
        const result = await authServices.sendForgotPasswordOtp(req.body);
        return res.status(result.status).json(result);
    } catch (error) {
        return res.status(500).json({
            status: 500,
            message: error.message
        });
    }
};

exports.verifyForgotPasswordOtp = async (req, res) => {
    try {
        const result = await authServices.verifyForgotPasswordOtp(req.body);
        return res.status(result.status).json(result);
    } catch (error) {
        return res.status(500).json({
            status: 500,
            message: error.message
        });
    }
};

exports.resetForgotPassword = async (req, res) => {
    try {
        const result = await authServices.resetForgotPassword(req.body);
        return res.status(result.status).json(result);
    } catch (error) {
        return res.status(500).json({
            status: 500,
            message: error.message
        });
    }
};
