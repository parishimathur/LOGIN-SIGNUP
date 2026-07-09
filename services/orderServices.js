const db = require("../models");
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const { Op } = require("sequelize");
const Orders = db.orders;
const Rules = db.rules;
const Results = db.results;

class OrderServices {

    async upload(body, file) {
            try {
            const { orderTitle, orderDescription } = body;
            if (!file) {
                return {
                    status: 400,
                    message: "Please upload a PDF!"
                };
            }
            const newOrder = await Orders.create({
                orderTitle,
                orderDescription,
                fileName: file.filename,
                filePath: file.path
            });

            const allRules = await Rules.findAll();
          const form = new FormData();

form.append("file",fs.createReadStream(file.path));

const response = await axios.post( "http://127.0.0.1:8000/extract",form,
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
        }
    }
async history() {
    try {

        const history = await Orders.findAll({
            attributes: [
                "orderId",
                "orderTitle",
                "orderDescription",
                "fileName",
                "percentage"
            ],
            order: [
                ["orderId", "DESC"]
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

async historyDetails(orderId) {
    try {
       const order = await Orders.findOne({
    where: {
        orderId: orderId
    },
    attributes: [
        "orderTitle",
        "orderDescription",
        "fileName",
        "percentage"
    ]
});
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
                    ]}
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
                percentage: order.percentage,
                results: comparison
            }};
    } catch (error) {
        console.log(error);
        return {
            status: 500,
            message: error.message
        };}
}
}
module.exports = new OrderServices();