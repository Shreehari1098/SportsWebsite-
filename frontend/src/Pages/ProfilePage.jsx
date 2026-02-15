import React, { useEffect, useState } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";// Import jwtDecode to decode token
import "../components/ProfilePage.css";
import b from "../assets/certificate.svg";
import ad from "../assets/adi.jpg";

const Sidebar = () => {
  const [formData, setFormData] = useState({
    userId: "",
    fullName: "",
    email: "",
    dob: "",
    department: "",
    semester: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);

  const departments = [
    "Computer Science",
    "Mechanical Engineering",
    "Electrical Engineering",
    "Civil Engineering",
    "Biomedical Engineering",
  ];

  // ✅ Extract userId from token on mount
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      try {
        const decoded = jwtDecode(token); // Decode JWT token
        console.log("🔓 Decoded Token:", decoded);
        setUserId(decoded.userId); // Set userId from token
      } catch (error) {
        console.error("❌ Error decoding token:", error);
      }
    }
  }, []);

  // ✅ Fetch profile data when userId is available
  useEffect(() => {
    if (userId) {
      fetchProfileData(userId);
    }
  }, [userId]); // Runs when userId is set

  const fetchProfileData = async (id) => {
    try {
      const response = await axios.get(`/api/profile/${id}`);
      console.log("✅ Profile Data Fetched:", response.data);
      setFormData(response.data);
    } catch (error) {
      console.error("❌ Error fetching profile data:", error);
    }
  };

  // ✅ Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // ✅ Enable editing
  const handleEditClick = () => setIsEditing(true);

  // ✅ Save updated profile via PUT request
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("📤 Sending Profile Update:", formData);

      const response = await axios.put(
        `/api/profile/${userId}`, // Use userId from token
        formData,
        { headers: { "Content-Type": "application/json" } }
      );

      console.log("✅ Profile Updated Successfully:", response.data);
      setIsEditing(false);
      fetchProfileData(userId); // Refresh profile data after updating
    } catch (error) {
      console.error("❌ Error updating profile:", error.response ? error.response.data : error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fullprofile">
      <div className="sidebar">
        <a href="/achievements">
          <img src={b} alt="Certificate Icon" className="icon" />
        </a>
      </div>
      <div className="text">
        <p>Welcome {formData.fullName || "User"}</p>
      </div>
      <div className="account">
        <div className="profile-info-container">
          <div className="user-details">
            <p className="username">{formData.fullName}</p>
            <p className="email">{formData.email}</p>
          </div>
          <div className="Ep">
            {!isEditing ? (
              <button onClick={handleEditClick}>Edit Profile</button>
            ) : (
              <div className="Save-Button">
                <button type="submit" onClick={handleSubmit} disabled={loading}>
                  {loading ? "Saving..." : "Save"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <form id="profileForm" className="table">
        <table>
          <tbody>
            <tr>
              <td><label>Full Name</label></td>
              <td><label>User Id</label></td>
            </tr>
            <tr>
              <td><input type="text" name="fullName" value={formData.fullName} onChange={handleChange} disabled={!isEditing} /></td>
              <td><input type="number" name="userId" value={formData.userId} disabled /></td>
            </tr>
            <tr>
              <td><label>D.O.B</label></td>
              <td><label>Department</label></td>
            </tr>
            <tr>
              <td><input type="text" name="dob" value={formData.dob} onChange={handleChange} disabled={!isEditing} /></td>
              <td>
                <input type="text" name="department" list="departmentList" value={formData.department} onChange={handleChange} disabled={!isEditing} />
                <datalist id="departmentList">
                  {departments.map((dept, index) => (
                    <option key={index} value={dept} />
                  ))}
                </datalist>
              </td>
            </tr>
            <tr>
              <td><label>Semester</label></td>
              <td><label>Email</label></td>
            </tr>
            <tr>
              <td><input type="text" name="semester" value={formData.semester} onChange={handleChange} disabled={!isEditing} /></td>
              <td><input type="text" name="email" value={formData.email} onChange={handleChange} disabled={!isEditing} /></td>
            </tr>
          </tbody>
        </table>
      </form>
    </div>
  );
};

export default Sidebar;
