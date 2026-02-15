import React, { useState } from 'react';
import '../components/SignupPage.css';

function SignupPage() {
  const [formData, setFormData] = useState({
    name: '',
    
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }
  
    const userData = {
      ...formData,
      role: formData.role || "user", // Set default role if not provided
    };
  
    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
  
      const data = await response.json();
      if (response.ok) {
        alert("Signup successful! ✅");
      } else {
        alert(`Signup failed: ${data.message}`);
      }
    } catch (error) {
      console.error("❌ Error during signup:", error);
      alert("Signup failed. Please try again.");
    }
  };
  
    return (
        <div className="signup-container">
            <div className="logo">
              <img src="/logopl.png" alt="No image"/> 
              <h3>SPORTEVE</h3>
            </div>          
            <div className="form-section">
                <h2>Sign Up</h2>
                <form className="signup-form" onSubmit={handleSubmit}>
                <label htmlFor="name">NAME</label>
                <input type="text" id="name" name="name" placeholder="ENTER NAME" required onChange={handleChange} />
               
                <label htmlFor="email">EMAIL ID</label>
                <input type="email" id="email" name="email" placeholder="ENTER EMAIL-ID" required onChange={handleChange} />
                <label htmlFor="pswd">PASSWORD</label>
                <input type="password" id="pswd" name="password" placeholder="ENTER PASSWORD" required onChange={handleChange} />
                <label htmlFor="cpswd">CONFIRM PASSWORD</label>
                <input type="password" id="cpswd" name="confirmPassword" placeholder="RE-ENTER PASSWORD" required onChange={handleChange} />
                <button type="submit" className="registerbutton">REGISTER</button>
                </form>
                <p className="login">Already registered? <a href='login'>Login</a></p>
            </div>    
        </div>
      );
};

export default SignupPage;