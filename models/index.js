const sequelize = require("../config/db");
const Sequelize = require("sequelize");

const db = {};

// connect db
const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log("Database connected successfully");
    } catch (error) {
        console.log("Database connection error");
        console.log(error);
    }
};

// register models
db.users = require("./users")(sequelize, Sequelize);
db.otpVerification = require("./otp_verification")(sequelize, Sequelize);
db.rules = require("./rules")(sequelize, Sequelize);
db.orders = require("./orders")(sequelize, Sequelize);
db.results = require("./results")(sequelize, Sequelize);
db.sequelize = sequelize;
db.Sequelize = Sequelize;

// export both
db.connectDB = connectDB;

module.exports = db;
