module.exports = (sequelize, DataTypes) => {
  const AartiBooking = sequelize.define(
    "AartiBooking",
    {
      aartibooking_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING(15),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      date: {
        type: DataTypes.DATEONLY, // stores YYYY-MM-DD
        allowNull: false,
      },
      time: {
        type: DataTypes.ENUM("morning", "evening", "special"),
        allowNull: false,
      },
      participants: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 1,
      },
      occasion: {
        type: DataTypes.ENUM(
          "birthday",
          "anniversary",
          "festival",
          "prayer",
          "memorial",
          "other",
        ),
        allowNull: true,
      },
      special_requests: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM("pending", "confirmed", "cancelled"),
        defaultValue: "pending",
      },
    },
    {
      tableName: "aarti_bookings",
      timestamps: true,
    },
  );

  return AartiBooking;
};
