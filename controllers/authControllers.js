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

exports.logout=async(req,res)=>{
    try{
        const result=await authServices.logout();
        return res.status(result.status).json(result);
    }catch(error){
        return res.status(500).json({
            status:500,
            message:error.message
        });
    }
    }


    exports.profile=async (req,res)=>{
      try{
        const user=req.user;
        const result=await authServices.profile(user);
        return res.status(result.status).json(result);
      }catch(error){
        console.log(error);
        return res.status(500).json({
            status:500,
            message:error.message
        });
      }  
      }
        
    exports.changePassword = async (req, res) => {
    try {
        const result = await authServices.changePassword(req.user,req.body);
        return res.status(result.status).json(result);
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            status: 500,
            message: error.message
        });
    }
};