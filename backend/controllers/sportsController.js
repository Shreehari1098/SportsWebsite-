const { Sport } = require("../config/database.js"); // ✅ Correct import

const getSports = async (req, res) => {
  try {
    const sports = await Sport.findAll(); // ✅ Fetch all sports
  
    if (sports.length === 0) {
      return res.status(404).json({ message: "No sports found." }); // ✅ Handle empty data
    }

    res.json(sports);
  } catch (error) {
    console.error("❌ Error fetching sports:", error.message); // ✅ Better error logging
    res.status(500).json({ error: "Failed to fetch sports." });
  }
};

module.exports = { getSports }; // ✅ Export for CommonJS
