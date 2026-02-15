module.exports = (sequelize, DataTypes) => {
    const Achievement = sequelize.define("Achievement", {
      achievement_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users", // Should match the table name exactly
          key: "user_id",
        },
      },
      image_url: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      uploaded_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    }, {
      tableName: "achievements", // Explicit table name
      timestamps: false,
    });
  
    return Achievement;
  };