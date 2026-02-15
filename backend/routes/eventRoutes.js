const express = require("express");
const { 
  createEvent, 
  getEvents, 
  getEventById, 
  getEventByName, 
  deleteEvent,
  updateEvent,
  saveFixture,
  getFixture 
} = require("../controllers/eventController.js");

const { registerTeam, getTeams } = require("../controllers/teamController.js");

const router = express.Router();

// ✅ Middleware to sanitize event_name
router.param("event_name", (req, res, next, eventName) => {
  let sanitizedEventName = eventName.replace(/[^a-zA-Z0-9_-]/g, "_").toLowerCase();

  // Ensure it starts with a letter (PostgreSQL table names cannot start with numbers)
  if (/^\d/.test(sanitizedEventName)) {
    sanitizedEventName = "event_" + sanitizedEventName;
  }

  // Check length constraint (PostgreSQL table names max 63 characters)
  req.sanitizedEventName = sanitizedEventName.substring(0, 63);

  next();
});

// ✅ Route to fetch all events
router.get("/", getEvents);

// ✅ Route to create a new event
router.post("/", createEvent);

// ✅ Route to fetch a specific event by its ID
router.get("/:event_id(\\d+)", getEventById);

// ✅ Route to update an event
router.put("/:event_id(\\d+)", updateEvent);

// ✅ Route to delete an event
router.delete("/:event_id(\\d+)", deleteEvent);

// ✅ Route to fetch an event by its NAME (placed AFTER event_id routes)
router.get("/:event_name", getEventByName);

// ✅ Route to register a team for a specific event
router.post("/:event_name/register-team", registerTeam);

// ✅ Route to fetch all teams for a specific event 
router.get("/:event_name/teams", getTeams);

// ✅ Route to save fixtures
router.post("/:event_name/save-fixture", saveFixture);

// ✅ Route to fetch fixtures
router.get("/:event_name/fixture", getFixture);

module.exports = router;
