import pkg from 'sequelize';
const { DataTypes } = pkg;
import sequelize from '../../config/database.js';
import Category from '../categoria/categoryModel.js';
import User from '../user/userModel.js';

const Workout = sequelize.define("Workout", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  capa : {
    type : DataTypes.STRING,
    allowNull : true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  video_url: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Category,
      key: "id",
    },
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: "id",
    },
  },
});

// Associações definidas com strings para evitar problemas de carregamento circular em testes
Workout.associate = (models) => {
  Workout.belongsTo(models.Category, {
    foreignKey: "category_id",
    as: "category",
  });
  
  Workout.belongsTo(models.User, { 
    foreignKey: "created_by", 
    as: "creator" 
  });
};

import { Model } from 'sequelize';

if (Category.prototype instanceof Model && User.prototype instanceof Model) {
    Workout.belongsTo(Category, { foreignKey: "category_id", as: "category" });
    Workout.belongsTo(User, { foreignKey: "created_by", as: "creator" });
    Category.hasMany(Workout, { foreignKey: "category_id", as: "workouts" });
    User.hasMany(Workout, { foreignKey: "created_by", as: "workoutsCreated" });
}

export default Workout;
