const express = require("express");
const router = express.Router();

const authRoutes = require("./authRoutes");


// Define route prefixes
router.use("/", authRoutes);


module.exports = router;