module.exports = (sequelize, DataTypes) => {
  const Volunteer = sequelize.define('Volunteer', {
    volunteer_id: {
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
    age: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    occupation: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    availability: {
      type: DataTypes.ENUM('weekdays', 'weekends', 'both', 'flexible'),
      allowNull: false,
    },
    interests: {
      // Stored as JSON array e.g. ["River Cleaning", "Blood Donation"]
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    experience: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    motivation: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      defaultValue: 'pending',
    },
  }, {
    tableName: 'volunteers',
    timestamps: true,
  });

  return Volunteer;
};
