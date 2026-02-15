const express = require("express");
const { getAllUsers } = require("../controllers/usersController.js");

const router = express.Router();

// ✅ Route to fetch all user IDs
router.get("/", getAllUsers);

module.exports = router; // ✅ CommonJS export
