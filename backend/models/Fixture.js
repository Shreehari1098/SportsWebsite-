// models/Fixture.js
module.exports = (sequelize, DataTypes) => {
  const Fixture = sequelize.define("Fixture", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    event_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    round: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    team1: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    team2: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    winner: {
      type: DataTypes.STRING(255),
      allowNull: true,
    }
  }, {
    tableName: "fixtures",
    timestamps: false
  });

  // Define associations
  Fixture.associate = (models) => {
    Fixture.belongsTo(models.Event, { foreignKey: "event_name", targetKey: "event_name" }); // Event Name FK
  };

  return Fixture;
};
