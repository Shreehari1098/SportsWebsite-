module.exports = (sequelize, DataTypes) => {
  const Player = sequelize.define(
    "Player",
    {
      player_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      team_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      event_id: {  // ✅ Change event_name to event_id
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "events", // ✅ Reference the correct table
          key: "event_id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      achievements: {
        type: DataTypes.TEXT,
      },
    },
    {
      tableName: "players",
      timestamps: false,
    }
  );

  Player.associate = (models) => {
    Player.belongsTo(models.User, {
      foreignKey: "user_id",
      onDelete: "CASCADE",
    });
    Player.belongsTo(models.Team, {
      foreignKey: "team_id",
      onDelete: "SET NULL",
    });
    Player.belongsTo(models.Event, {
      foreignKey: "event_id", // ✅ Correct foreign key
      targetKey: "event_id",  // ✅ Ensure this matches the primary key of `events`
      onDelete: "CASCADE",
    });
  };

  return Player;
};
