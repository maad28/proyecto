const express = require('express');
const cors = require('cors');
const path = require('path');
const sequelize = require('./config/database'); 
const usuariosRouter = require('./routes/usuarios'); // Rutas de usuarios
const mascotasRouter = require('./routes/mascotas');  
const adoptanteRouter = require('./routes/adoptante');  // Agregar la ruta de adopción
const authMiddleware = require('./middleware/authMiddleware');
const errorMiddleware = require('./middleware/errorMiddleware');
const adopcionRoutes = require('./routes/adopciones');
const recomendarRouter = require('./routes/recomendar');
const vacunasRouter = require('./routes/vacunas');
const uploadRoutes = require('./routes/upload');

require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware global
app.use(cors());
app.use(express.json());  // Para manejar datos en formato JSON

// Ruta estática para los archivos subidos (fotos)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/upload', uploadRoutes);
// Usar las rutas de usuarios
app.use('/usuarios', usuariosRouter);  // Ya maneja tanto el registro como login

// Usar las rutas de mascotas
app.use('/mascotas', mascotasRouter);  // Asegúrate de que esta ruta esté configurada correctamente

// Usar las rutas de adopción
app.use('/adoptante', adoptanteRouter);

app.use('/adopciones', adopcionRoutes);
app.use('/recomendar', recomendarRouter);
app.use('/vacunas',vacunasRouter);

// Middleware para manejar errores
app.use(errorMiddleware);



// Sincronizar los modelos con la base de datos
sequelize.sync({ force: false })  // Cambia 'force: true' a 'false' para no eliminar datos en desarrollo
  .then(() => {
    console.log('Base de datos sincronizada');
  })
  .catch((err) => {
    console.error('Error al sincronizar la base de datos:', err);
  });

// Iniciar el servidor
app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});
