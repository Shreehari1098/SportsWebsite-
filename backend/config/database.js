require('dotenv').config();
const { Sequelize, DataTypes } = require('sequelize');

// Validate environment variables
if (!process.env.PG_PASSWORD) {
  console.error('❌ Database password is required');
  process.exit(1);
}

// Initialize Sequelize
const sequelize = new Sequelize(
  process.env.PG_DATABASE,
  process.env.PG_USER,
  process.env.PG_PASSWORD,
  {
    host: process.env.PG_HOST,
    port: process.env.PG_PORT,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    dialectOptions: {
      ssl: process.env.NODE_ENV === 'production' ? {
        require: true,
        rejectUnauthorized: false
      } : false
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// Import all models
const User = require('../models/user')(sequelize, DataTypes);
const Achievement = require('../models/Achievement')(sequelize, DataTypes);
const Sport = require('../models/Sport')(sequelize, DataTypes);
const Event = require('../models/Event')(sequelize, DataTypes);
const Team = require('../models/Team')(sequelize, DataTypes);
const Player = require('../models/Player')(sequelize, DataTypes);
const Fixture = require('../models/Fixture')(sequelize, DataTypes);


//if (process.env.NODE_ENV !== "test") {  
  
  // Define associations
  if (User.associate) User.associate({ User, Achievement, Player });
  if (Achievement.associate) Achievement.associate({ User });
  if (Sport.associate) Sport.associate({ Sport, Event, Team });
  if (Event.associate) Event.associate({ Event, Sport, Team, Player });
  if (Team.associate) Team.associate({ Team, Sport, Event, Player });
  if (Player.associate) Player.associate({ Player, User, Team, Event });
  if (Fixture.associate) Fixture.associate({ Event });
//}
  
// Test connection function
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
};

// Export everything
module.exports = {
  sequelize,
  testConnection,
  User,
  Achievement,
  Sport,
  Event,
  Team,
  Player,
  Fixture
};