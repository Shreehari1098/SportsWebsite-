const { Event, Fixture } = require("../config/database.js");

// ✅ Fetch all events
const getEvents = async (req, res) => {
  try {
    const events = await Event.findAll();
    res.json(events);
  } catch (error) {
    console.error("❌ Error fetching events:", error);
    res.status(500).json({ error: "Failed to fetch events" });
  }
};

// ✅ Fetch event by name
const getEventByName = async (req, res) => {
  try {
    const eventName = req.sanitizedEventName; // Use sanitized name
    const event = await Event.findOne({ where: { event_name: eventName } });

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json(event);
  } catch (error) {
    console.error("❌ Error fetching event:", error);
    res.status(500).json({ error: "Failed to fetch event" });
  }
};

// ✅ Fetch event by ID
const getEventById = async (req, res) => {
  try {
    const event_id = Number(req.params.event_id);

    if (!Number.isInteger(event_id)) {
      return res.status(400).json({ error: "Invalid event ID" });
    }

    const event = await Event.findByPk(event_id);

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json(event);
  } catch (error) {
    console.error("❌ Error fetching event by ID:", error);
    res.status(500).json({ error: "Failed to fetch event" });
  }
};

// ✅ Create a new event
const createEvent = async (req, res) => {
  try {
    const { event_name, sport_id, event_date, location, status, num_players } = req.body;

    if (!event_name || !sport_id || !event_date || !location) {
      return res.status(400).json({ error: "All required fields must be filled." });
    }

    const existingEvent = await Event.findOne({ where: { event_name } });
    if (existingEvent) {
      return res.status(400).json({ error: "Event name already exists." });
    }

    const newEvent = await Event.create({
      event_name,
      sport_id,
      event_date,
      location,
      status: status || "upcoming",
      num_players: num_players || 1,
    });

    res.status(201).json({ message: "✅ Event created successfully!", event: newEvent });
  } catch (error) {
    console.error("❌ Error creating event:", error);
    res.status(500).json({ error: "Failed to create event" });
  }
};

// ✅ Update an existing event
const updateEvent = async (req, res) => {
  const event_id = Number(req.params.event_id);
  const { event_name, event_date, location, status, num_players } = req.body;

  try {
    if (!Number.isInteger(event_id)) {
      return res.status(400).json({ error: "Invalid event ID" });
    }

    const event = await Event.findByPk(event_id);
    
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    if (!event_name && !event_date && !location && !status && !num_players) {
      return res.status(400).json({ error: "At least one field is required for update." });
    }

    await event.update({
      event_name: event_name || event.event_name,
      event_date: event_date || event.event_date,
      location: location || event.location,
      status: status || event.status,
      num_players: num_players || event.num_players
    });

    res.json({ message: "✅ Event updated successfully", event });
  } catch (error) {
    console.error("❌ Error updating event:", error);
    res.status(500).json({ error: "Failed to update event" });
  }
};

// ✅ Delete an event by ID
const deleteEvent = async (req, res) => {
  try {
    const event_id = Number(req.params.event_id);

    if (!Number.isInteger(event_id)) {
      return res.status(400).json({ error: "Invalid event ID" });
    }

    const event = await Event.findByPk(event_id);

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    await event.destroy();
    res.json({ message: "✅ Event deleted successfully!" });

  } catch (err) {
    console.error("❌ Error deleting event:", err);
    res.status(500).json({ error: "Failed to delete event." });
  }
};

// ✅ Save fixture (Corrected)
const saveFixture = async (req, res) => {
  try {
    const { event_name, bracket } = req.body;

    // 🔍 Validate input
    if (!event_name || !bracket || !Array.isArray(bracket) || bracket.length === 0) {
      return res.status(400).json({ error: "Invalid or missing data." });
    }

    console.log("📌 Received bracket:", bracket);

    // ✅ Delete existing fixture before saving new one
    await Fixture.destroy({ where: { event_name } });

    let fixtureData = [];

    bracket.forEach((round, roundIndex) => {
      if (!Array.isArray(round)) {
        console.error(`❌ Error: Expected round ${roundIndex + 1} to be an array but got`, typeof round, round);
        return; // Skip this iteration if data is incorrect
      }

      round.forEach((match) => {
        if (!Array.isArray(match) || match.length < 1) {
          console.error(`❌ Error: Invalid match format in round ${roundIndex + 1}:`, match);
          return; // Skip invalid matches
        }

        fixtureData.push({
          event_name,
          round: roundIndex + 1,
          team1: match[0],
          team2: match[1] === "BYE" ? null : match[1],
          winner: null, // Winner will be updated later
        });
      });
    });

    // ✅ Ensure at least one valid fixture exists before saving
    if (fixtureData.length === 0) {
      return res.status(400).json({ error: "No valid fixture data to save." });
    }

    // ✅ Save new fixture
    await Fixture.bulkCreate(fixtureData);

    res.status(201).json({ message: "✅ Fixture saved successfully!" });
  } catch (error) {
    console.error("❌ Error saving fixture:", error);
    res.status(500).json({ error: "Failed to save fixture." });
  }
};

// ✅ Fetch fixture for a given event
const getFixtureByEvent = async (req, res) => {
  try {
    const { event_name } = req.params;

    const fixture = await Fixture.findAll({ where: { event_name }, order: [["round", "ASC"]] });

    if (!fixture || fixture.length === 0) {
      return res.status(404).json({ error: "Fixture not found" });
    }

    res.json(fixture);
  } catch (error) {
    console.error("❌ Error fetching fixture:", error);
    res.status(500).json({ error: "Failed to fetch fixture." });
  }
};

const getFixture = async (req, res) => {
  try {
      const { sanitizedEventName } = req; // Middleware sanitizes event_name

      console.log(`🔍 Fetching fixture for event: ${sanitizedEventName}`);

      // ✅ Check if the table exists before querying
      const fixture = await Fixture.findAll({
          where: { event_name: sanitizedEventName }
      });

      if (!fixture.length) {
          return res.status(404).json({ message: "Fixture not found for this event." });
      }

      res.status(200).json(fixture);
  } catch (error) {
      console.error("❌ Error fetching fixture:", error); // ✅ Print full error stack
      res.status(500).json({ message: "Server error retrieving fixture", error: error.message });
  }
};

// ✅ Export all functions
module.exports = { 
  getEvents, 
  getEventById, 
  getEventByName, 
  createEvent, 
  deleteEvent, 
  updateEvent, 
  saveFixture, 
  getFixture ,
  getFixtureByEvent 
};
