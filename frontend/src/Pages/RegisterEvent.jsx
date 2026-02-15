import React, { useState, useEffect } from "react";
import axios from "axios";
import "../components/RegisterEvent.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function RegisterEvent() {
  const [eventDetails, setEventDetails] = useState({
    event_name: "",
    sport_id: "",
    event_date: "",
    location: "",
    status: "upcoming",
    num_players: 1, // ✅ Ensure default value is a number
  });

  const [sports, setSports] = useState([]);
  const [message, setMessage] = useState("");
  const [existingEvents, setExistingEvents] = useState([]);

  useEffect(() => {
    fetchSports();
    fetchExistingEvents();
  }, []);

  const fetchSports = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/sports`);
      setSports(res.data);
      console.log(res.data)
    } catch (err) {
      console.error("Error fetching sports:", err);
      setMessage("⚠️ Failed to load sports.");
    }
  };

  const fetchExistingEvents = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/events`);
      setExistingEvents(res.data.map(event => event.event_name.toLowerCase()));
    } catch (err) {
      console.error("Error fetching events:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setEventDetails((prev) => ({
      ...prev,
      [name]: name === "num_players" ? Number(value) : value, // ✅ Ensure num_players is a number
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!eventDetails.event_name || !eventDetails.sport_id || !eventDetails.event_date || !eventDetails.location) {
      setMessage("⚠️ All fields are required.");
      return;
    }

    if (new Date(eventDetails.event_date) < new Date()) {
      setMessage("⚠️ Event date cannot be in the past.");
      return;
    }

    if (isNaN(eventDetails.num_players) || eventDetails.num_players < 1) {
      setMessage("⚠️ Number of players must be at least 1.");
      return;
    }

    if (existingEvents.includes(eventDetails.event_name.toLowerCase())) {
      setMessage("⚠️ Event name already exists.");
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/events`, eventDetails);
      setMessage(res.data.message || "✅ Event registered successfully!");

      setEventDetails({
        event_name: "",
        sport_id: "",
        event_date: "",
        location: "",
        status: "upcoming",
        num_players: 1, // ✅ Reset num_players to default value
      });

      fetchExistingEvents();
    } catch (err) {
      console.error("❌ Error:", err.response?.data || err.message);
      setMessage(`❌ ${err.response?.data?.error || "Error registering event."}`);
    }
  };

  return (
    <div className="register-container">
      <h2 className="register-title">Register Event</h2>
      {message && <p className="message">{message}</p>}

      <form className="register-form" onSubmit={handleSubmit}>
        <label>Event Name</label>
        <input type="text" name="event_name" value={eventDetails.event_name} onChange={handleChange} required />

        <label>Sport</label>
        <select name="sport_id" value={eventDetails.sport_id} onChange={handleChange} required>
          <option value="">Select a Sport</option>
          {sports.map((sport) => (
            <option key={sport.sport_id} value={sport.sport_id}>
              {sport.name}
            </option>
          ))}
        </select>

        <label>Event Date</label>
        <input type="date" name="event_date" value={eventDetails.event_date} onChange={handleChange} required min={new Date().toISOString().split("T")[0]} />

        <label>Location</label>
        <input type="text" name="location" value={eventDetails.location} onChange={handleChange} required />

        <label>Status</label>
        <select name="status" value={eventDetails.status} onChange={handleChange} required>
          <option value="upcoming">Upcoming</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>

        <label>Number of Players</label>
        <input type="number" name="num_players" value={eventDetails.num_players} onChange={handleChange} required min="1" />

        <button className="register-button" type="submit">Submit</button>
      </form>
    </div>
  );
}
