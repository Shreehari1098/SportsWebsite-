import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../components/RegisterTeam.css"; // ✅ Import the CSS file

const API_BASE_URL = "http://localhost:5000";

export default function RegisterTeam() {
  const { event_name } = useParams();
  const [teamName, setTeamName] = useState("");
  const [numPlayers, setNumPlayers] = useState(0);
  const [userIds, setUserIds] = useState([]);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // ✅ Step 1: Fetch event data to get the number of players
  useEffect(() => {
    const fetchEventData = async () => {
      try {
        const response = await axios.get(`/events/${event_name}`);
        setNumPlayers(response.data.num_players);
        setUserIds(new Array(response.data.num_players).fill("")); // Initialize empty player IDs
      } catch (error) {
        console.error("Error fetching event data:", error);
      }
    };

    fetchEventData();
  }, [event_name]);

  // ✅ Step 2: Handle user ID input changes
  const handleUserIdChange = (index, value) => {
    const updatedUserIds = [...userIds];
    updatedUserIds[index] = value ? parseInt(value) : ""; // Convert to integer or keep as empty string
    setUserIds(updatedUserIds);
  };

  // ✅ Step 3: Submit the form with validation
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate inputs before submitting
    if (!teamName.trim()) {
      setMessage("❌ Team name is required.");
      return;
    }

    // Check if all user IDs are filled and valid
    const validUserIds = userIds.filter((id) => id && !isNaN(id));
    if (validUserIds.length !== numPlayers) {
      setMessage("❌ Please enter valid User IDs for all players.");
      return;
    }

    console.log("Submitting Payload:", {
      team_name: teamName,
      user_ids: validUserIds,  // Ensure correct payload key as per backend
    });

    try {
      await axios.post(`/events/${event_name}/register-team`, {
        team_name: teamName,
        user_ids: validUserIds,
      });

      setMessage("✅ Team registered successfully!");
      setTimeout(() => navigate(`/teams/${event_name}`), 1500);
    } catch (error) {
      console.error("❌ Error registering team:", error.response?.data || error.message);
      setMessage("❌ Failed to register team.");
    }
  };

  return (
    <div className="register-team-container">
      <h2>Register Team for {event_name}</h2>
      {message && <p className="message">{message}</p>}

      <form onSubmit={handleSubmit}>
        <label>Team Name</label>
        <input
          type="text"
          placeholder="Enter Team Name"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          required
        />

        <h3>Enter User IDs for Players (Total: {numPlayers})</h3>
        {userIds.map((id, index) => (
          <input
            key={index}
            type="number"
            placeholder={`User ID ${index + 1}`}
            value={userIds[index]}
            onChange={(e) => handleUserIdChange(index, e.target.value)}
            required
          />
        ))}

        <button type="submit">Submit</button>
      </form>
    </div>
  );
}
