const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    try {

        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                status: 401,
                message: "Token is required"
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                status: 401,
                message: "Invalid token"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || "dev_secret"
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            status: 401,
            message: "Unauthorized"
        });

    }
};

module.exports = authMiddleware;