module.exports = (sequelize, Sequelize) => {
    const otpVerification = sequelize.define("otp_verification", {
        id: {
            type: Sequelize.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },

        email: {
            type: Sequelize.STRING(50),
            allowNull: false
        },

        otp: {
            type: Sequelize.STRING(6),
            allowNull: false
        },

        expiresAt: {
            type: Sequelize.DATE,
            allowNull: false
        }
    },
    {
            tableName: "otp_verification",
            timestamps: false
        });
  
    return otpVerification;
};
