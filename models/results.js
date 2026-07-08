module.exports = (sequelize, Sequelize) => {

    const results = sequelize.define("results", {

        resultId: {

            type: Sequelize.INTEGER,

            primaryKey: true,

            autoIncrement: true,

            allowNull: false

        },

        orderId: {

            type: Sequelize.INTEGER,

            allowNull: false

        },

        ruleId: {

            type: Sequelize.INTEGER,

            allowNull: false

        },

        status: {

            type: Sequelize.ENUM("PASS", "FAIL")

        },

        remarks: {

            type: Sequelize.STRING(300)

        },

        createdAt: {

            type: Sequelize.DATE

        }

    }, {

        tableName: "results",

        timestamps: false

    });

    return results;

};