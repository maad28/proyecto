const db = require('../models');
const axios = require('axios');

const solicitarAdopcion = async (req, res) => {
  try {
    const mascotaId = parseInt(req.params.mascotaId);
    const { iniciarProceso } = req.body;
    const usuarioId = req.usuario.id;

    if (isNaN(mascotaId)) {
      return res.status(400).json({ error: 'ID de mascota inválido' });
    }

    const mascota = await db.Mascota.findByPk(mascotaId);
    if (!mascota) {
      return res.status(404).json({ error: 'Mascota no encontrada' });
    }

    // ... resto del código igual ...

    // Verificar que no sea el dueño
    if (mascota.usuarioId === usuarioId) {
      return res.status(400).json({ error: 'No puedes adoptar tu propia mascota' });
    }

    // Verificar que no exista solicitud previa
    const existeSolicitud = await db.Adopcion.findOne({
      where: {
        mascotaId,
        usuarioId,
        estado: ['pendiente', 'aprobada']
      }
    });

    if (existeSolicitud) {
      return res.status(400).json({ error: 'Ya existe una solicitud para esta mascota' });
    }

    // Crear la solicitud
    const solicitud = await db.Adopcion.create({
      mascotaId,
      usuarioId,
      estado: 'pendiente',
      iniciarProceso: iniciarProceso || false
    });

    // Actualizar estado de la mascota
    await db.Mascota.update(
      { estado: 'en_proceso' },
      { where: { id: mascotaId } }
    );

    // Obtener datos completos para la respuesta
    const solicitudCompleta = await db.Adopcion.findByPk(solicitud.id, {
      include: [
        {
          model: db.Usuario,
          as: 'adoptante',
          attributes: ['id', 'nombre', 'email', 'telefono']
        },
        {
          model: db.Mascota,
          as: 'mascota',
          attributes: ['id', 'nombre', 'especie', 'raza', 'foto']
        }
      ]
    });

    res.status(201).json(solicitudCompleta);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const crearSolicitud = async (req, res) => {
  const { mascotaId } = req.body;
  const usuarioId = req.usuario.id;

  try {
    // Verificar si ya existe la solicitud antes de crearla
    const existe = await db.Adopcion.findOne({
      where: { usuarioId, mascotaId }
    });

    if (existe) {
      return res.status(400).json({
        success: false,
        message: 'Ya realizaste una solicitud para esta mascota.'
      });
    }

    // Crear nueva solicitud
    const solicitud = await db.Adopcion.create({
      usuarioId,
      mascotaId,
      estado: 'pendiente'
    });

    // Obtener datos de la mascota
    const mascota = await db.Mascota.findByPk(mascotaId);
    // Obtener datos del adoptante (usuario que solicita)
    const usuario = await db.Usuario.findByPk(usuarioId);
    // Obtener datos de la fundación (usuario dueño de la mascota)
    const fundacion = await db.Usuario.findByPk(mascota.usuarioId);

    // Enviar al webhook de Make
    await axios.post('https://hook.us2.make.com/6jw83x7y7bnb3u5yuwav2n9e82liu3ri', {
      adoptante: {
        nombre: usuario.nombre,
        email: usuario.email,
        telefono: usuario.telefono,
        direccion: usuario.direccion
      },
      mascota: {
        nombre: mascota.nombre,
        raza: mascota.raza,
        edad: mascota.edad
      },
      fundacion: {
        nombre: fundacion?.nombre,
        email: fundacion?.email,
        telefono: fundacion?.telefono
      },
      fecha: solicitud.createdAt
    });

    res.status(201).json({
      success: true,
      message: 'Solicitud enviada correctamente.',
      data: solicitud
    });

  } catch (err) {
    console.error('Error al crear solicitud:', err);

    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Ya realizaste una solicitud para esta mascota.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error al crear la solicitud'
    });
  }
};


const gestionarAdopcion = async (req, res) => {
  try {
    const { id } = req.params;
    const { accion } = req.body;

    const solicitud = await db.Adopcion.findByPk(id, {
      include: [
        {
          model: db.Mascota,
          as: 'mascota',
          attributes: ['id', 'nombre', 'especie', 'raza', 'foto', 'usuarioId']
        },
        {
          model: db.Usuario,
          as: 'adoptante',
          attributes: ['id', 'nombre', 'email']
        }
      ]
    });

    if (!solicitud) {
      return res.status(404).json({ error: 'Solicitud no encontrada' });
    }

    // Validar que la fundación sea la dueña de la mascota
    if (solicitud.mascota.usuarioId !== req.usuario.id) {
      return res.status(403).json({ error: 'No autorizado para gestionar esta solicitud' });
    }

    let estadoCorreo = '';

    if (accion === 'aprobar') {
      solicitud.estado = 'aprobada';
      solicitud.fechaAprobacion = new Date();
      await solicitud.save();

      // Rechazar otras solicitudes
      await db.Adopcion.update(
        { estado: 'rechazada' },
        {
          where: {
            mascotaId: solicitud.mascotaId,
            id: { [db.Sequelize.Op.ne]: solicitud.id },
            estado: 'pendiente'
          }
        }
      );

      // Marcar mascota como adoptada
      await db.Mascota.update(
        { estado: 'adoptada' },
        { where: { id: solicitud.mascotaId } }
      );

      estadoCorreo = 'aprobada';
    }

    if (accion === 'rechazar') {
      solicitud.estado = 'rechazada';
      await solicitud.save();
      estadoCorreo = 'rechazada';
    }

    if (!['aprobada', 'rechazada'].includes(estadoCorreo)) {
      return res.status(400).json({ error: 'Acción inválida' });
    }

    // 🔹 Enviar webhook a Make para notificar al adoptante
    try {
      await axios.post('https://hook.us2.make.com/3bnyvmc6md75lvatyg2f2tbee5j9j4m9', {
        adoptante: {
          nombre: solicitud.adoptante.nombre,
          email: solicitud.adoptante.email
        },
        mascota: {
          nombre: solicitud.mascota.nombre,
          raza: solicitud.mascota.raza
        },
        estado: estadoCorreo, // "aprobada" o "rechazada"
        fecha: new Date()
      });
    } catch (error) {
      console.error('Error enviando a Make:', error.message);
    }

    return res.json({ message: `Solicitud ${estadoCorreo}` });

  } catch (err) {
    console.error('Error en gestionarAdopcion:', err);
    res.status(500).json({ error: 'Error al procesar la solicitud' });
  }
};

const obtenerSolicitudesPorFundacion = async (req, res) => {
  try {
    const solicitudes = await db.Adopcion.findAll({
      include: [
        {
          model: db.Mascota,
           as: 'mascota',
          where: { usuarioId: req.usuario.id },
          attributes: ['id', 'nombre', 'foto', 'estado']
        },
        {
          model: db.Usuario,
          as: 'adoptante',
          attributes: ['id', 'nombre', 'email', 'telefono', 'cedula', 'direccion']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(solicitudes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const obtenerAdopcionesPorFundacion = async (req, res) => {
  try {
    const adopciones = await db.Adopcion.findAll({
      include: [
        {
          model: db.Mascota,
          as: 'mascota',
          where: { usuarioId: req.usuario.id }, // Filtra por el dueño de la mascota (fundación)
          attributes: ['id', 'nombre', 'especie', 'foto'],
          required: true
        },
        {
          model: db.Usuario,
          as: 'adoptante',
          attributes: ['id', 'nombre', 'email', 'telefono']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(adopciones);
  } catch (error) {
    console.error('Error en obtenerAdopcionesPorFundacion:', error);
    res.status(500).json({ 
      error: 'Error al obtener las adopciones',
      details: process.env.NODE_ENV === 'development' ? {
        message: error.message,
        stack: error.stack
      } : undefined
    });
  }
};

const cancelarSolicitud = async (req, res) => {
  try {
    const solicitud = await db.Adopcion.findByPk(req.params.id);
    if (!solicitud) {
      return res.status(404).json({ error: 'Solicitud no encontrada' });
    }

    if (solicitud.usuarioId !== req.usuario.id) {
      return res.status(403).json({ error: 'No autorizado para cancelar esta solicitud' });
    }

    await solicitud.destroy();

    res.json({ success: true, message: 'Solicitud cancelada correctamente' });
  } catch (error) {
    console.error('Error al cancelar solicitud:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const obtenerTodasLasSolicitudesDelAdoptante = async (req, res) => {
  try {
    const solicitudes = await db.Adopcion.findAll({
      where: { usuarioId: req.usuario.id }, // Todas las solicitudes de este adoptante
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
    res.status(500).json({ error: 'Error al obtener solicitudes' });
  }
};

module.exports = {
  solicitarAdopcion,
  gestionarAdopcion,
  obtenerSolicitudesPorFundacion,
  obtenerAdopcionesPorFundacion,
  crearSolicitud,
  cancelarSolicitud,
  obtenerTodasLasSolicitudesDelAdoptante
};