const orderServices = require("../services/orderServices");
exports.upload = async (req, res) => {
    try {

        const body = req.body;
        const file = req.file;
        const user = req.user;
        const result = await orderServices.upload(body, file, user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            status: 500,
            message: error.message
        });
    }};

exports.history = async (req, res) => {
    try {
        const user = req.user;
        const result = await orderServices.history(user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            status: 500,
            message: error.message
        });
    }
};

exports.historyDetails = async (req, res) => {
    try {
       const { orderId } = req.params;
       const user = req.user;
    const result = await orderServices.historyDetails(orderId, user);
    return res.status(result.status).json(result);
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            status: 500,
            message: "Controller Error"
        });
    }
};
