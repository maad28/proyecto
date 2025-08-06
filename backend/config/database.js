// config/databse.js
const { Sequelize } = require('sequelize');

// Crear la conexión a la base de datos MySQL
const sequelize = new Sequelize('adopcion_mascotas', 'root', '', {
  host: 'localhost',
  dialect: 'mysql'
});

// Probar la conexión
sequelize.authenticate()
  .then(() => console.log('Conectado a la base de datos'))
  .catch(err => console.error('No se pudo conectar a la base de datos:', err));

module.exports = sequelize;
