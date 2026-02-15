// models/Event.js
module.exports = (sequelize, DataTypes) => {
  const Event = sequelize.define("Event", {
    event_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    event_name: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true
    },
  
    sport_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    event_date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    location: DataTypes.STRING,
    status: {
      type: DataTypes.ENUM('upcoming', 'ongoing', 'completed'),
      defaultValue: 'upcoming'
    },
    num_players: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1
      }
    }
  }, {
    tableName: "events",
    timestamps: false
  });

  Event.associate = (models) => {
    Event.belongsTo(models.Sport, { foreignKey: 'sport_id' });
    Event.hasMany(models.Team, { foreignKey: 'event_name' });
    Event.hasMany(models.Player, { foreignKey: 'event_name' });
  };

  return Event;
};