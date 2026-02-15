const dotenv = require('dotenv');
const express = require('express');
const cors = require('cors');
const { sequelize, testConnection } = require('./config/database');

const eventRoutes = require("./routes/eventRoutes.js"); 
const sportsRoutes = require("./routes/sportsRoutes.js"); 
const usersRoutes = require("./routes/usersRoutes.js"); 
const uploadRoutes = require("./routes/uploadImageRoutes");
const adminRoutes = require("./routes/admin.js");

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

// Build path
const path = require("path");
const _dirname = path.dirname("");
const buildPath = path.join(_dirname, "../frontend/dist");
app.use(express.static(buildPath));

app.get("/", function(req, res) {
  res.sendFile(
    path.join(_dirname, "../frontend/dist/index.html"),
    function(err) {
      if (err) {
        res.status(500).send(err);
      }
    }
  );
});

// Routes
app.use("/api/profile/", require("./routes/profileRoutes"));
app.use("/api/", require("./routes/loginRoutes"));
app.use("/api/", uploadRoutes);
app.use("/events", eventRoutes);
app.use("/sports", sportsRoutes);
app.use("/users", usersRoutes);
app.use("/", adminRoutes);

// Database connection (non-blocking)
const initializeDatabase = async () => {
  try {
    const isConnected = await testConnection();
    if (isConnected) {
      await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
      console.log('✅ Database connected and synced');
    } else {
      console.warn('⚠️ Database connection failed, continuing without database');
    }
  } catch (error) {
    console.error('⚠️ Database initialization error:', error.message);
  }
};

// Server startup
const startServer = async () => {
  // Initialize database but don't block server startup
  initializeDatabase();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = app;