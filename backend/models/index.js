require("dotenv").config(); // ✅ Load environment variables

const { Sequelize, DataTypes } = require("sequelize");
const SportModel = require("./Sport.js");
const EventModel = require("./Event.js");
const UserModel = require("./user.js");
const TeamModel = require("./Team.js");
const PlayerModel = require("./Player.js"); // ✅ Import Player model

// Create Sequelize instance
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: "postgres",
    logging: false,
  }
);

// Initialize Models
const Sport = SportModel(sequelize, DataTypes);
const Event = EventModel(sequelize, DataTypes);
const User = UserModel(sequelize, DataTypes);
const Team = TeamModel(sequelize, DataTypes);
const Player = PlayerModel(sequelize, DataTypes); // ✅ Initialize Player model

// ✅ Export all models
module.exports = { sequelize, Sport, Event, User, Team, Player };
