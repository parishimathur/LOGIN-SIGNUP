module.exports = (sequelize, Sequelize) => {

    const orders = sequelize.define("orders", {

        orderId: {

            type: Sequelize.INTEGER,

            primaryKey: true,

            autoIncrement: true,

            allowNull: false

        },

        orderTitle: {

            type: Sequelize.STRING(500),

            allowNull: false

        },

        orderDescription: {

            type: Sequelize.STRING(500)

        },

        fileName: {

            type: Sequelize.STRING(255),

            allowNull: false

        },

        filePath: {

            type: Sequelize.STRING(500),

            allowNull: false

        },

        uploadedAt: {

            type: Sequelize.DATE

        }

    }, {

        tableName: "orders",

        timestamps: false

    });

    return orders;

};