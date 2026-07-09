const orderServices = require("../services/orderServices");
exports.upload = async (req, res) => {
    try{
        const body=req.body ;
        const file=req.file;
        const result=await orderServices.upload(body,file);
        return res.status(result.status).json(result);
        }catch(error){

    console.log(error);

    return res.status(500).json({
        status:500,
        message:error.message
    });

}}
exports.history=async(req,res)=> {
    try{
const result=await orderServices.history();
return res.status(result.status).json(result);

}catch(error){
    console.log(error);
    return{
        status:500,
        message:error.message
    }
}  
}

exports.historyDetails = async (req, res) => {
    try {
        const { orderId } = req.params;
        const result = await orderServices.historyDetails(orderId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            status: 500,
            message: "Controller Error"
        });
    }
};
