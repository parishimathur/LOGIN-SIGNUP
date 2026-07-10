const express = require("express");

const router = express.Router();

const upload = require("../middlewares/upload");

const orderController = require("../controllers/orderControllers");

const authMiddleware = require("../middlewares/authMiddleware");

router.post("/upload",authMiddleware,upload.single("file"),orderController.upload);
router.get("/history",authMiddleware, orderController.history);
router.get("/history/:orderId",authMiddleware,orderController.historyDetails);
module.exports = router;