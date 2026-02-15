import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "../components/EditEvent.css";


const API_BASE_URL = import.meta.env.VITE_API_URL

export default function EditEvent() {
  const { event_id } = useParams();
  const navigate = useNavigate();
  const [eventData, setEventData] = useState({
    event_name: "",
    event_date: "",
    location: "",
    status: "",
    num_players: "",
  });

  useEffect(() => {
    fetchEvent();
  }, []);

  const fetchEvent = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/events/${event_id}`);
      setEventData(res.data);
    } catch (err) {
      console.error("Error fetching event:", err);
      alert("Failed to fetch event details.");
    }
  };

  const handleChange = (e) => {
    setEventData({ ...eventData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_BASE_URL}/events/${event_id}`, eventData);
      alert("Event updated successfully!");
      navigate("/");
    } catch (err) {
      console.error("Error updating event:", err);
      alert("Failed to update event.");
    }
  };

  return (
    <div className="edit-event-container">
      <h2>Edit Event</h2>
      <form onSubmit={handleSubmit}>
        <label>Event Name:</label>
        <input type="text" name="event_name" value={eventData.event_name} onChange={handleChange} required />

        <label>Event Date:</label>
        <input type="date" name="event_date" value={eventData.event_date} onChange={handleChange} required />

        <label>Location:</label>
        <input type="text" name="location" value={eventData.location} onChange={handleChange} required />

        <label>Status:</label>
        <select name="status" value={eventData.status} onChange={handleChange} required>
          <option value="upcoming">Upcoming</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>

        <label>Number of Players:</label>
        <input type="number" name="num_players" value={eventData.num_players} onChange={handleChange} required />

        <button type="submit">Save Changes</button>
      </form>
    </div>
  );
}
