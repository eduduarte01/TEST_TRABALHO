import pkg from 'sequelize';
const { DataTypes } = pkg;
import sequelize from '../../config/database.js';

const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.STRING, allowNull: false }, 
    email: { type: DataTypes.STRING, allowNull: false, validate: { isEmail: true } }, 
    password: { type: DataTypes.STRING, allowNull: false },
    fullName: { type: DataTypes.STRING, allowNull: true },
    bio: { type: DataTypes.STRING(255), allowNull: true },
    profilePicture: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "default-profile.png",
    },
    isBlocked: { type: DataTypes.BOOLEAN, defaultValue: false },
    isAdmin: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    timestamps: true,
    tableName: "users",
    indexes: [
      { unique: true, fields: ["username"], name: "idx_unique_username" },
      { unique: true, fields: ["email"], name: "idx_unique_email" },
    ],
  }
);

export default User;
