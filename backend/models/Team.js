// models/Team.js
module.exports = (sequelize, DataTypes) => {
  const Team = sequelize.define("Team", {
    team_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    team_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    sport_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    event_id: { // FIX: Use event_id instead of event_name
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "events", // Reference the correct table
        key: "event_id"
      }
    }
  }, {
    tableName: "teams",
    timestamps: false
  });

  Team.associate = (models) => {
    Team.belongsTo(models.Sport, { foreignKey: 'sport_id' });
    Team.belongsTo(models.Event, { foreignKey: 'event_id' }); // FIX: Use event_id
    Team.hasMany(models.Player, { foreignKey: 'team_id' });
  };

  return Team;
};
