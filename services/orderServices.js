const db = require("../models");
const fs = require("fs");
const path = require("path");

const Orders = db.orders;
const Rules = db.rules;
const Results = db.results;

class OrderServices {

    async upload(body, file) {

        try {

            const { orderTitle, orderDescription } = body;

            // Only PDF is mandatory
            if (!file) {
                return {
                    status: 400,
                    message: "Please upload a PDF."
                };
            }

            // Save Order
            const newOrder = await Orders.create({
                orderTitle,
                orderDescription,
                fileName: file.filename,
                filePath: file.path
            });

            // Fetch all rules
            const allRules = await Rules.findAll();

            // Read output.json
            const jsonPath = path.join(__dirname, "../json/output.json");

            if (!fs.existsSync(jsonPath)) {
                return {
                    status: 404,
                    message: "output.json not found."
                };
            }

            const jsonData = JSON.parse(
                fs.readFileSync(jsonPath, "utf8")
            );

            let passCount = 0;
            const responseArray = [];

            // Compare every rule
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

                // Save result
                await Results.create({
                    orderId: newOrder.orderId,
                    ruleId: rule.ruleId,
                    status: status
                });

                // Response array
                responseArray.push({
                    ruleId: rule.ruleId,
                    ruleCode: rule.ruleCode,
                    expected: rule.data,
                    extracted: matchedRule ? matchedRule.value : null,
                    status: status
                });
            }

            // Calculate percentage
            const percentage = Number(
                ((passCount / allRules.length) * 100).toFixed(2)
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
}

module.exports = new OrderServices();