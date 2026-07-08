module.exports = (sequelize, Sequelize) => {

    const rules = sequelize.define("rules", {

        ruleId: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
        },

        ruleCode: {
            type: Sequelize.STRING(500)
        },

        parameters: {
            type: Sequelize.STRING(700)
        },

        data: {
            type: Sequelize.STRING(1000)
        }

    }, {

        tableName: "rules",
        timestamps: false

    });

    return rules;

};