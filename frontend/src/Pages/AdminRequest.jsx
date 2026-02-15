import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const AdminRequest = () => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
  
    const token = localStorage.getItem("token"); // Get user token
  
    if (!token) {
      setError("You must be logged in to request admin access.");
      return;
    }
  
    try {
      const response = await fetch("/request-admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Send token
        },
        body: JSON.stringify({ password }),
      });
  
      // Check if response is JSON
      const contentType = response.headers.get("content-type");
      let data = {};
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        throw new Error("Server returned an invalid response.");
      }
  
      if (response.ok) {
        alert("✅ You are now an admin!");
        navigate("/profile"); // Redirect to profile or another page
      } else {
        setError(data.error || "❌ Incorrect password!");
      }
    } catch (error) {
      setError("⚠️ Error processing request. Please try again.");
      console.error(error);
    }
  };

  return (
    <div style={{ textAlign: "center", padding: "20px" }}>
      <h2>Admin Access Request</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder="Enter Admin Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Request Admin Access</button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
};

export default AdminRequest;
