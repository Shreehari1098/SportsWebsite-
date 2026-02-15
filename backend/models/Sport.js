// models/Sport.js
module.exports = (sequelize, DataTypes) => {
  const Sport = sequelize.define("Sport", {
    sport_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    players: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
  }, {
    tableName: "sports",
    timestamps: false,
  });

  Sport.associate = (models) => {
    Sport.hasMany(models.Event, { foreignKey: 'sport_id' });
    Sport.hasMany(models.Team, { foreignKey: 'sport_id' });
  };

  return Sport;
};