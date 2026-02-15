const { User } = require("../config/database");

// ✅ Get all users (to validate user IDs)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({ attributes: ["user_id"] }); // Fetch only user_id
    res.json(users);
  } catch (error) {
    console.error("❌ Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users." });
  }
};

// Export functions using CommonJS
module.exports = { getAllUsers };
