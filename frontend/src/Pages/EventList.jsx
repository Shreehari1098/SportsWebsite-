import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../components/EventList.css"; // ✅ Ensure this file exists

const API_BASE_URL = import.meta.env.VITE_API_URL

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
  }, []);

  // ✅ Fetch all events from the backend
  const fetchEvents = async () => {
    setLoading(true);
    setError("");

    try {
      console.log("🔄 Fetching events...");
      const res = await axios.get(`${API_BASE_URL}/events`);
      console.log("✅ Fetched events:", res.data);

      if (Array.isArray(res.data)) {
        setEvents(res.data);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      console.error("❌ Error fetching events:", err);
      setError(err.response?.data?.error || "⚠️ Failed to load events.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete an event
  const deleteEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    try {
      await axios.delete(`${API_BASE_URL}/events/${eventId}`);
      setEvents(events.filter((event) => event.event_id !== eventId));
      console.log("✅ Event deleted successfully");
    } catch (err) {
      console.error("❌ Error deleting event:", err);
      alert("⚠️ Failed to delete event.");
    }
  };

  return (
    <div className="event-container">
      <div className="header">
        <h2 className="event-heading">Event List</h2>
        <button className="add-event-button" onClick={() => navigate("/addevent")}>
          ADD EVENT
        </button>
      </div>

      {loading && <p className="text-center text-gray-600">Loading events...</p>}

      {error && (
        <div className="error-container text-center">
          <p className="text-red-500">{error}</p>
          <button className="retry-button" onClick={fetchEvents}>Retry</button>
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <p className="text-center text-gray-500">🚨 No events found. Try adding one!</p>
      )}

      {!loading && !error && events.length > 0 && (
        <div className="event-grid">
          {events.map((event) => (
            <div 
              key={event.event_id} 
              className="event-card"
              onClick={() => navigate(`/teams/${event.event_name}`)}
            >
              <div className="overlay">
                <h3 className="event-title">{event.event_name}</h3>
                <p className="event-details">
                  <strong>Date:</strong> {new Date(event.event_date).toLocaleDateString()}
                </p>
                <p className="event-details">
                  <strong>Location:</strong> {event.location || "N/A"}
                </p>
                <div className="button-group">
                  <button
                    className="register-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/register-team/${event.event_name}`);
                    }}
                  >
                    {event.status === "completed" ? "View Details" : "REGISTER"}
                  </button>
                  
                  {/* 🆕 Update Event Button */}
                  <button
                    className="edit-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/edit-event/${event.event_id}`);
                    }}
                  >
                    ✏️ Edit
                  </button>

                  <button
                    className="delete-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteEvent(event.event_id);
                    }}
                  >
                    ❌ Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
