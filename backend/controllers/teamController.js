// Import necessary models
const { Team, Event, Player, User } = require("../config/database.js");

// ✅ Function to register a team with user_ids
const registerTeam = async (req, res) => {
  const { event_name } = req.params;
  const { team_name, user_ids } = req.body; // Extract data from request payload

  console.log("📌 Incoming Request:", { event_name, team_name, user_ids });

  // Step 1: Validate input
  if (!team_name) {
    console.log("❌ Validation Error: Team name is required.");
    return res.status(400).json({ error: "Team name is required." });
  }
  if (!Array.isArray(user_ids) || user_ids.length === 0) {
    console.log("❌ Validation Error: User IDs are required.");
    return res.status(400).json({ error: "User IDs are required." });
  }

  try {
    // Step 2: Check if the event exists
    console.log("🔍 Checking if event exists...");
    const event = await Event.findOne({ where: { event_name } });
    if (!event) {
      console.log(`❌ Event '${event_name}' does not exist.`);
      return res.status(404).json({ error: `Event '${event_name}' does not exist.` });
    }
    console.log("✅ Event found:", event);

    // Step 3: Check if the team name already exists for this event
    console.log("🔍 Checking if team already exists...");
    const existingTeam = await Team.findOne({ where: { event_name, team_name } });
    if (existingTeam) {
      console.log("❌ Team name already registered for this event.");
      return res.status(400).json({ error: "Team name already registered for this event." });
    }

    // Step 4: Validate the number of players
    console.log(`🔍 Validating number of players (Expected: ${event.num_players}, Received: ${user_ids.length})`);
    if (user_ids.length !== event.num_players) {
      console.log("❌ Incorrect number of players.");
      return res.status(400).json({ error: `The number of players must be ${event.num_players}.` });
    }

    // Step 5: Create the team in the database
    console.log("🛠 Creating team...");
    const newTeam = await Team.create({
      team_name,
      event_name,
      sport_id: event.sport_id,
    });
    console.log("✅ Team created:", newTeam);

    // Step 6: Register each player in the database
    console.log("🔍 Registering players...");
    await Promise.all(
      user_ids.map(async (user_id) => {
        // Validate if the user exists in the users table
        console.log(`🔍 Checking if user ${user_id} exists...`);
        const user = await User.findByPk(user_id);
        if (!user) {
          console.log(`❌ User with ID ${user_id} does not exist.`);
          throw new Error(`User with ID ${user_id} does not exist.`);
        }

        // Create a new player entry for the team
        console.log(`✅ Registering user ${user_id} to team ${newTeam.team_id}...`);
        await Player.create({
          user_id,
          team_id: newTeam.team_id,
          event_name,
          achievements: "", // Adjust if achievements are required
        });
      })
    );

    // Step 7: Send a success response
    console.log(`✅ Team '${team_name}' registered successfully!`);
    res.json({
      message: `✅ Team '${team_name}' registered with ${user_ids.length} players!`,
      team: newTeam,
    });
  } catch (error) {
    console.error("❌ Error registering team:", error);
    res.status(500).json({ error: "Failed to register team.", details: error.message });
  }
};

// ✅ Function to get teams for a specific event
const getTeams = async (req, res) => {
  const { event_name } = req.params;

  try {
    // Check if the event exists
    const event = await Event.findOne({ where: { event_name } });
    if (!event) {
      return res.status(404).json({ error: `Event '${event_name}' does not exist.` });
    }

    // Fetch teams for the event
    const teams = await Team.findAll({
      where: { event_name },
      attributes: ["team_name"],
    });

    res.json(teams);
  } catch (error) {
    console.error("❌ Error fetching teams:", error.message);
    res.status(500).json({ error: "Failed to fetch teams." });
  }
};

// Export functions using CommonJS
module.exports = {
  registerTeam,
  getTeams,
};
