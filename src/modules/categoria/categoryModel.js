import pkg from 'sequelize';
const { DataTypes } = pkg;
import sequelize from '../../config/database.js';

const Category = sequelize.define('Category', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    }
}, { 
    underscored: true,
    tableName: 'categories',
    timestamps: true
});

export default Category;
