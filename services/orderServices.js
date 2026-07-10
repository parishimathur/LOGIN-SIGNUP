const db = require("../models");
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const { Op } = require("sequelize");
const Orders = db.orders;
const Rules = db.rules;
const Results = db.results;

class OrderServices {
async upload(body, file, user) {
    try {
        const { orderTitle, orderDescription } = body;
        if (!file) {
            return {
                status: 400,
                message: "Please upload a PDF!"
            };
        }

        const newOrder = await Orders.create({
            userId: user.id,
            orderTitle,
            orderDescription,
            fileName: file.originalname,
            filePath: file.path,
            uploadedAt: new Date()
        });

        const allRules = await Rules.findAll();
        const form = new FormData();
        form.append("file", fs.createReadStream(file.path));
        const response = await axios.post("http://127.0.0.1:8000/extract",form,
            {
                headers: form.getHeaders()
            }
        );
        const jsonData = response.data.data;

        let passCount = 0;
        const responseArray = [];
        for (const rule of allRules) {
            const matchedRule = jsonData.find(item =>
                item.ruleCode === rule.ruleCode
            );

            let status = "FAIL";
            if (
                matchedRule &&
                matchedRule.value &&
                matchedRule.value.trim().toLowerCase() ===
                rule.data.trim().toLowerCase()
            ) {
                status = "PASS";
                passCount++;
            }

            await Results.create({
                orderId: newOrder.orderId,
                ruleId: rule.ruleId,
                status: status
            });

            responseArray.push({
                ruleId: rule.ruleId,
                ruleCode: rule.ruleCode,
                expected: rule.data,
                extracted: matchedRule ? matchedRule.value : null,
                status: status
            });
        }

        const percentage = Number(
            ((passCount / allRules.length) * 100).toFixed(2)
        );
        await Orders.update(
            {
                percentage: percentage
            },
            {
                where: {
                    orderId: newOrder.orderId
                }
            }
        );

        return {
            status: 200,
            message: "Comparison completed successfully.",
            apiData: {
                orderId: newOrder.orderId,
                orderTitle: newOrder.orderTitle,
                orderDescription: newOrder.orderDescription,
                fileName: newOrder.fileName,
                uploadedAt: newOrder.uploadedAt,
                percentage: percentage,
                totalRules: allRules.length,
                passedRules: passCount,
                failedRules: allRules.length - passCount,
                results: responseArray
            }
        };
    } catch (error) {
        console.log(error);
        return {
            status: 500,
            message: error.message
        };
    }}
     
async history(user) {
    try {
        const history = await Orders.findAll({
            where: {
                userId: user.id
            },
            attributes: [
                "orderId",
                "orderTitle",
                "orderDescription",
                "fileName",
                "percentage",
                "uploadedAt"
            ],
            order: [
                ["uploadedAt", "DESC"]
            ]
        });
        return {
            status: 200,
            message: "History fetched successfully!",
            apiData: history
        };
    } catch (error) {
        console.log(error);
        return {
            status: 500,
            message: error.message
        };
    }
}


     async historyDetails(orderId, user) {
    try {
        const order = await Orders.findOne({
            where: {
                orderId: orderId,
                userId: user.id},
            attributes: [
                "orderTitle",
                "orderDescription",
                "fileName",
                "uploadedAt",
                "percentage"
            ]});
        if (!order) {
            return {
                status: 404,
                message: "Order not found."
            };
        }
        const results = await Results.findAll({
            where: {
                orderId: orderId
            },
            include: [
                {
                    model: Rules,
                    attributes: [
                        "ruleCode",
                        "data"
                    ]
                }
            ]
        });
        const comparison = results.map(item => ({
            ruleCode: item.rule.ruleCode,
            expected: item.rule.data,
            status: item.status
        }));
        return {
            status: 200,
            message: "Comparison fetched successfully.",
            apiData: {
                orderTitle: order.orderTitle,
                orderDescription: order.orderDescription,
                fileName: order.fileName,
                uploadedAt: order.uploadedAt,
                percentage: order.percentage,
                results: comparison
            }};
    } catch (error) {
        console.log(error);
        return {
            status: 500,
            message: error.message
        };
    }}}
module.exports = new OrderServices(); 