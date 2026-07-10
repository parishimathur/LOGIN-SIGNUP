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


db.connectDB = connectDB;

db.orders.hasMany(db.results, {
    foreignKey: "orderId"
});

db.results.belongsTo(db.orders, {
    foreignKey: "orderId"
});

db.rules.hasMany(db.results, {
    foreignKey: "ruleId"
});

db.results.belongsTo(db.rules, {
    foreignKey: "ruleId"
});
db.users.hasMany(db.orders, {
    foreignKey: "userId"
});

db.orders.belongsTo(db.users, {
    foreignKey: "userId"
});
module.exports = db;
