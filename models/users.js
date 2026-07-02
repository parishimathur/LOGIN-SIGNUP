module.exports = (sequelize, Sequelize) => {
    const users = sequelize.define("users", {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
        },
        fullName: {
            type: Sequelize.STRING(30),
            allowNull: false
        },
        username: {
            type: Sequelize.STRING(20),
            allowNull: false,
            unique: true
        },
        email: {
            type: Sequelize.STRING(50),
            allowNull: false,
            unique: true
        },
        password: {
            type: Sequelize.STRING(255),
            allowNull: false
        },
        isVerified: {
            type: Sequelize.BOOLEAN,
            defaultValue: false
        }
    },
    {
            tableName: "users",
            timestamps: false
        });


    return users;
};
