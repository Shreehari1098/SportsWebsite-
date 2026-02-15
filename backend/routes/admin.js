const express = require("express");
const jwt = require("jsonwebtoken");
const { User } = require("../config/database"); // Import user model
require("dotenv").config();

const router = express.Router();

// POST: Verify admin password & update role
router.post("/request-admin", async (req, res) => {
    try {
        console.log("Verify admin password & update role")
        const token = req.headers.authorization?.split(" ")[1]; // Extract token
        if (!token) return res.status(401).json({ error: "Unauthorized" });

        const decoded = jwt.verify(token, process.env.JWT_SECRET); // Decode JWT
        const userId = decoded.userId;

        const { password } = req.body;
        if (password != process.env.ADMIN_SECRET) {
            return res.status(403).json({ error: "Incorrect password" });
        }

        // Update user role to 'admin'
        await User.update({ role: "admin" }, { where: { user_id: userId } });

        res.json({ message: "User promoted to admin!" });

    } catch (error) {
        console.error("Admin request error:", error);
        res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;
