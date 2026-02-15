import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../components/HomePage.css";
import a from "../assets/account1.svg";
import m from "../assets/mp.jpg";
import img1 from "../assets/b1.jpg";
import img2 from "../assets/c1.jpg";
import img3 from "../assets/c2.jpg";

const Sports = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Check if JWT token exists
    const token = localStorage.getItem("token");
    if (token) {
      setIsLoggedIn(true);
      console.log(token);
    } else {
      setIsLoggedIn(false);
    }
  }, []);

  const handleProfileClick = () => {
    if (isLoggedIn) {
      navigate("/profile");
    } else {
      alert("You must be logged in to access the profile page!");
      navigate("/login");
    }
  };

  const handleAdminRequest = () => {
    if (!isLoggedIn) {
      alert("You must be logged in to request admin access!");
      return;
    }
    navigate("/admin-request"); // Navigate to admin request page
  };

  const handleLogout = () => {
    localStorage.removeItem("token"); // Remove token
    setIsLoggedIn(false);
    navigate("/login"); // Redirect to login page
  };

  return (
    <>
      {/* Header Section */}
      <div className="sports">
        <div className="logo">
          <img src="/logopl.png" alt="No image" />
          <h3>SPORTEVE</h3>
        </div>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/aboutus">About Us</a></li>
          <li><a href="/events">Events</a></li>
        </ul>
        
        {/* Profile Icon with Authentication Check */}
        <img 
          src={a} 
          alt="Account Icon" 
          className="icon1" 
          onClick={handleProfileClick} 
          style={{ cursor: "pointer" }} 
        />
      </div>

      {/* Middle Section */}
      <div className="middle-section">
        <img src={m} alt="Middle Section Logo" className="logo1" />
        <div className="mid-text">
          <span>The Only <br /><span className="highlight">Sporting</span> Platform</span>
        </div>
        <div className="mid-text1">
          <span>Join now itself on this platform & be updated with the sports events in our campus</span>

          {/* Login Button */}
          {!isLoggedIn && (
            <button className="Login-button" onClick={() => navigate(`/login`)}>Login</button>
          )}

          {/* Admin Request Button - Redirects to /admin-request */}
          {isLoggedIn && (
            <button 
              className="admin-request-button" 
              onClick={handleAdminRequest}
            >
              Request Admin Access
            </button>
          )}

          {/* Logout Button */}
          {isLoggedIn && (
            <button className="Logout-button" onClick={handleLogout}>Logout</button>
          )}
        </div>
      </div>

      {/* Image Section */}
      <div className="img">
        <div className="img-section">
          <a href="/gallery" className="view-more-link">
            <div className="View">
              <span className="Vt">View More:</span>
            </div>
            <div className="images">
              <img src={img1} alt="Image 1" className="image" />
              <img src={img2} alt="Image 2" className="image" />
              <img src={img3} alt="Image 3" className="image" />
            </div>
          </a>
        </div>
      </div>
    </>
  );
};

export default Sports;
