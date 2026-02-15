import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ReCAPTCHA from "react-google-recaptcha";
import "../components/LoginPage.css";

function LoginPage() {
  const [userId, setUserId] = useState(""); 
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // ✅ Ensure state is set properly on mount
  useEffect(() => {
    setUserId("");
    setPassword("");
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        alert("Login successful!");
        navigate("/"); 
      } else {
        setError(data.message || "Invalid credentials");
      }
    } catch (err) {
      setError("Server error. Please try again.");
    }
  };

  return (
    <div className="login-container">
      <div className="logo">
        <img src="/logopl.png" alt="No image" />
        <h3>SPORTEVE</h3>
      </div>
      <div className="wrapper">
        <div className="login-box">
          <h2>Log In</h2>
          {error && <p className="error">{error}</p>}
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>User ID</label>
              <input
                type="text"
                id="userId"
                required
                value={userId || ""} // ✅ Prevents controlled vs uncontrolled issue
                onChange={(e) => setUserId(e.target.value)}
                autoComplete="off" // ✅ Prevent browser autofill issues
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                id="password"
                required
                value={password || ""}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="off"
              />
              <div className="fp">
                <a href="/forgot-password" className="forgot-password">
                  FORGOT PASSWORD?
                </a>
              </div>
            </div>
            <button type="submit" className="login-button">Sign In</button>
          </form>
          <p className="dont">
            Don’t have an account? <a href="/signup">Create one</a>
          </p>
        </div>
        <div className="recaptcha">
          <ReCAPTCHA sitekey="6LdvSukqAAAAADW6tjNrkryFQhgUJarpk_tx69dw" onChange={() => {}} />
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
