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
            allowNull: true

        },

        orderDescription: {
            type: Sequelize.STRING(500),
            allowNull: true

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

        },

        percentage: {
            type: Sequelize.FLOAT,
            allowNull: true

        }

    }, {

        tableName: "orders",
        timestamps: false

    });

    return orders;

};