// models/razas.js
const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database'); // Asegúrate de que esta ruta es correcta

const Raza = (sequelize, DataTypes) => {
  class Raza extends Model {}

  Raza.init({
    raza: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,  // Asegura que cada raza sea única
    }
  }, {
    sequelize,  // Pasa la instancia de sequelize
    modelName: 'Raza',  // Define el nombre del modelo
    tableName: 'razas',  // Nombre de la tabla en la base de datos
  });

  return Raza;  // Retorna el modelo Raza
};

module.exports = Raza;  // Exporta el modelo para usarlo en otros archivos
