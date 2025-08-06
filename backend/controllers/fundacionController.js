const db = require('../models');

// Obtener mascotas de la fundación
const obtenerMascotas = async (req, res) => {
  try {
    const mascotas = await db.Mascota.findAll({
      where: { usuarioId: req.usuario.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(mascotas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener solicitudes de adopción para las mascotas de la fundación
const obtenerSolicitudes = async (req, res) => {
  try {
    const solicitudes = await db.Adopcion.findAll({
      include: [
        {
          model: db.Mascota,
          where: { usuarioId: req.usuario.id },
          attributes: ['id', 'nombre', 'foto', 'estado']
        },
        {
          model: db.Usuario,
          as: 'adoptante',
          attributes: ['id', 'nombre', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(solicitudes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Gestionar solicitud de adopción
const gestionarAdopcion = async (req, res) => {
  try {
    const { id } = req.params;
    const { accion } = req.body;

    const solicitud = await db.Adopcion.findOne({
      where: { id },
      include: [{
        model: db.Mascota,
        where: { usuarioId: req.usuario.id }
      }]
    });

    if (!solicitud) {
      return res.status(404).json({ error: 'Solicitud no encontrada' });
    }

    const nuevoEstado = accion === 'aprobar' ? 'aprobada' : 'rechazada';
    
    await db.sequelize.transaction(async (t) => {
      // Actualizar estado de la solicitud
      await db.Adopcion.update(
        { estado: nuevoEstado, fechaAprobacion: new Date() },
        { where: { id }, transaction: t }
      );

      // Si se aprueba, actualizar estado de la mascota
      if (accion === 'aprobar') {
        await db.Mascota.update(
          { estado: 'adoptado' },
          { where: { id: solicitud.mascotaId }, transaction: t }
        );
      }
    });

    res.json({ mensaje: `Solicitud ${nuevoEstado} correctamente` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  obtenerMascotas,
  obtenerSolicitudes,
  gestionarAdopcion
};