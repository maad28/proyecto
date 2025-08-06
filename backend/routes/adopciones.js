const express = require('express');
const db = require('../models');

const router = express.Router();
const {
  crearSolicitud,
  solicitarAdopcion,
  gestionarAdopcion,
  obtenerSolicitudesPorFundacion,
  obtenerAdopcionesPorFundacion, cancelarSolicitud, obtenerTodasLasSolicitudesDelAdoptante
} = require('../controllers/adopcionController');
const { verificarToken, esFundacion, esAdoptante } = require('../middleware/authMiddleware');

// Ruta para crear solicitud (nueva)
router.post('/solicitudes', verificarToken, esAdoptante, crearSolicitud);

// Ruta para solicitar adopción
router.post('/:id/solicitar', verificarToken, esAdoptante, solicitarAdopcion);

// Ruta para gestionar adopción
router.put('/:id/gestionar', verificarToken, esFundacion, gestionarAdopcion);

// Ruta alias para solicitudes (para que funcione /adopciones/fundacion)
router.get('/fundacion', verificarToken, esFundacion, obtenerSolicitudesPorFundacion);


// Ruta para obtener solicitudes
router.get('/fundacion/solicitudes', verificarToken, esFundacion, obtenerSolicitudesPorFundacion);
router.delete('/solicitudes/:id', verificarToken, cancelarSolicitud);

// Ruta para obtener adopciones
router.get('/fundacion/adopciones', verificarToken, esFundacion, obtenerAdopcionesPorFundacion);

router.get('/adoptante/pendientes', verificarToken, async (req, res) => {
  try {
    const solicitudes = await db.Adopcion.findAll({
      where: {
        usuarioId: req.usuario.id,
        estado: 'pendiente'
      },
      include: [
        {
          model: db.Mascota,
          as: 'mascota',
          attributes: ['id', 'nombre', 'foto', 'estado']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(solicitudes);
  } catch (err) {
    console.error('Error al obtener solicitudes:', err);
    res.status(500).json({ error: 'Error al obtener solicitudes pendientes' });
  }
});

// Obtener solicitud activa del adoptante
router.get('/adoptante/activa', verificarToken, esAdoptante, async (req, res) => {
  try {
    const solicitud = await db.Adopcion.findOne({
      where: {
        usuarioId: req.usuario.id,
        estado: 'pendiente'
      },
      include: [
        {
          model: db.Mascota,
          as: 'mascota',
          attributes: ['id', 'nombre', 'especie', 'foto']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    if (!solicitud) {
      return res.status(404).json({ error: 'No tienes solicitudes activas' });
    }

    res.json(solicitud);
  } catch (error) {
    console.error('Error al obtener solicitud activa:', error);
    res.status(500).json({ error: 'Error al obtener solicitud activa' });
  }
});

// adopciones.js
router.get('/adoptante/adoptadas', verificarToken, async (req, res) => {
  try {
    const adopciones = await db.Adopcion.findAll({
      where: {
        usuarioId: req.usuario.id,
        estado: 'aprobada'
      },
      include: [
        {
          model: db.Mascota,
          as: 'mascota',
          attributes: ['id', 'nombre', 'especie', 'raza', 'edad', 'foto']
        }
      ],
      order: [['fechaAprobacion', 'DESC']]
    });

    res.json(adopciones);
  } catch (err) {
    console.error('Error al obtener adopciones:', err);
    res.status(500).json({ error: 'Error al obtener mascotas adoptadas' });
  }
});

// Obtener todas las solicitudes del adoptante (pendientes, aprobadas y rechazadas)
router.get('/adoptante/todas', verificarToken, obtenerTodasLasSolicitudesDelAdoptante);

module.exports = router;