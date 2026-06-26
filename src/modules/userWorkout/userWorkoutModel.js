import pkg from 'sequelize';
const { DataTypes } = pkg;
import sequelize from '../../config/database.js';
import User from '../user/userModel.js';
import Workout from '../workout/workoutModel.js';

const UserWorkout = sequelize.define("UserWorkout", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: "id",
    },
  },
  workout_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Workout,
      key: "id",
    },
    onDelete: "CASCADE",
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

import { Model } from 'sequelize';

if (User.prototype instanceof Model && Workout.prototype instanceof Model) {
    UserWorkout.belongsTo(User, { foreignKey: "user_id", as: "user" });
    UserWorkout.belongsTo(Workout, { foreignKey: "workout_id", as: "workout", onDelete: "CASCADE" });

    User.hasMany(UserWorkout, { foreignKey: "user_id", as: "userWorkouts" });
    Workout.hasMany(UserWorkout, { foreignKey: "workout_id", as: "workoutUsers", onDelete: "CASCADE" });
}

export default UserWorkout;
