const express = require("express");
const sequelize = require("../config/database.js");

const router = express.Router();

// ✅ Fetch teams for a specific event
router.get("/events/:event_name/teams", async (req, res) => {
  const { event_name } = req.params;
  const sanitizedEventName = event_name.replace(/\W/g, "_").toLowerCase();

  try {
    // ✅ Check if the table exists
    const tableExists = await sequelize.getQueryInterface().showAllTables();
    if (!tableExists.includes(sanitizedEventName)) {
      return res.status(404).json({ error: `Event table '${sanitizedEventName}' does not exist.` });
    }

    // ✅ Fetch teams from the event table
    const teams = await sequelize.query(
      `SELECT team_name FROM "${sanitizedEventName}";`,
      { type: sequelize.QueryTypes.SELECT }
    );

    res.json({ teams });
  } catch (error) {
    console.error("❌ Error fetching teams:", error);
    res.status(500).json({ error: "Failed to fetch teams." });
  }
});

module.exports = router; // ✅ CommonJS Export
