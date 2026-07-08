const express = require("express");

const router = express.Router();

const upload = require("../middlewares/upload");

const orderController = require("../controllers/orderControllers");

router.post("/upload",upload.single("file"),orderController.upload);

module.exports = router;