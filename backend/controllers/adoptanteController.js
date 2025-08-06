const db = require('../models');
const { spawn } = require('child_process');
const path = require('path');
const { Op } = require('sequelize');
const { remove } = require('diacritics');
const { escape } = require('querystring');


const AdoptanteForm = db.AdoptanteForm; // Corregido el nombre del modelo
const Mascota = db.Mascota;

const normalizar = (valor) => {
  return remove(String(valor).toLowerCase().trim());
};
// Función para guardar formulario
const guardarFormularioAdopcion = async (req, res) => {
  let {
    especie,
    size,
    edad,
    raza,
    alergias,
    alquilerResidencia,
    kids,
    temperamento,
    esterilizacion,
    atencionMedica,
    usuarioId,
    estiloVida,
    nivelRecursos, // Asignar valor por defecto si no se proporciona
    tiempoDedicacion,
    experiencia 
    
  } = req.body;

  if (!usuarioId) {
    return res.status(400).json({
      error: 'El ID de usuario es requerido',
      details: 'Debes estar autenticado para enviar un formulario'
    });
  }

  try {
    const usuario = await db.Usuario.findByPk(usuarioId);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Normalizar campos (excepto edad y usuarioId)
    especie = normalizar(especie);
    size = normalizar(size);
    raza = normalizar(raza);
    alergias = normalizar(alergias);
    alquilerResidencia = normalizar(alquilerResidencia);
    kids = normalizar(kids);
    temperamento = normalizar(temperamento);
    esterilizacion = normalizar(esterilizacion);
    atencionMedica = normalizar(atencionMedica);
    estiloVida = normalizar(estiloVida);
    nivelRecursos = normalizar(req.body.nivelRecursos || 'medio'); // Asignar valor por defecto si no se proporciona
    tiempoDedicacion = normalizar(tiempoDedicacion);
    experiencia = normalizar(experiencia);

    const formulario = await AdoptanteForm.create({
      especie,
      size,
      alergias,
      edad,
      raza,
      alquilerResidencia,
      esterilizacion,
      kids,
      temperamento,
      atencionMedica,
      usuarioId,
      estiloVida,
      tiempoDedicacion,
      nivelRecursos,
      experiencia
    });

    res.status(201).json(formulario);
  } catch (error) {
    console.error('Error al guardar formulario:', error);

    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        error: 'Error de validación',
        details: error.errors.map(e => e.message)
      });
    }

    res.status(500).json({
      error: 'Error al guardar el formulario',
      details: process.env.NODE_ENV === 'development' ? error.message : null
    });
  }
};

// Función para obtener razas
const obtenerRazas = async (req, res) => {
  try {
    const razas = await db.Mascota.findAll({
      attributes: ['raza'],
      group: ['raza'],
      raw: true
    });
    res.json(razas.map(r => r.raza));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Función para obtener mascotas recomendadas (versión optimizada)
const obtenerMascotasRecomendadas = async (formulario, mascotas) => {
  return new Promise((resolve, reject) => {
    const python = spawn('C:/Users/tompi/proyecto/backend/myenv2/Scripts/python.exe', [
      path.join(__dirname, '../ml_services/recomendador.py')
    ]);

    let output = '';
    
    // Asegura que se envía solo el objeto plano (sin metadata de Sequelize)
    const plainMascotas = mascotas.map(m => m.get ? m.get({ plain: true }) : m);

    python.stdin.write(JSON.stringify({ formulario, mascotas: plainMascotas }));
    python.stdin.end();

    python.stdout.on('data', (data) => {
      output += data.toString();
    });

    python.stderr.on('data', (data) => {
      console.error('Error en script Python:', data.toString());
    });

    python.on('close', (code) => {
      if (code !== 0) {
        return reject(new Error('Error en el script Python'));
      }

      try {
        const result = JSON.parse(output);

        if (!result || result.error) {
          return reject(new Error(result?.error || 'Respuesta inválida del script'));
        }

        const procesarMascotas = (mascotasArray) => {
          return mascotasArray.map(m => ({
            id: m.mascota.id,
            nombre: m.mascota.nombre,
            especie: m.mascota.especie,
            raza: m.mascota.raza,
            edad: m.mascota.edad,
            estiloVida: m.mascota.estiloVida,
            temperamento: m.mascota.temperamento, 
            size: m.mascota.size,
            nivelRecursos: m.mascota.nivelRecursos,
            esterilizacion: m.mascota.esterilizacion, 
            atencionMedica: m.mascota.atencionMedica,
            compatibilidad: `${(m.score * 100).toFixed(2)}%`,
            puntuacion: m.score,
            coincidencias_peso: m.coincidencias_peso, // 🔹 Nuevo
            puntaje_max: m.puntaje_max,               // 🔹 Nuevo
            detalle_coincidencias: m.detalle_coincidencias // 🔹 Nuevo
          }));
        };

        const otrasOpciones = [
          ...procesarMascotas(result.sugerencias?.recomendadas || []),
          ...procesarMascotas(result.sugerencias?.no_recomendadas || [])
        ];

        const response = {
          mejorOpcion: result.mejor_opcion
            ? procesarMascotas([result.mejor_opcion])[0]
            : null,
          otrasOpciones
        };

        resolve(response);
      } catch (err) {
        console.error('Error procesando resultados:', err.message);
        reject(new Error('Error al procesar resultados de recomendación'));
      }
    });
  });
};
// Función auxiliar para determinar el nivel de compatibilidad
function getCompatibilityLevel(score) {
  if (score > 0.85) return 'excelente';
  if (score > 0.7) return 'buena';
  if (score > 0.5) return 'regular';
  return 'baja';
}

function getCompatibilityLevel(score) {
  if (score > 0.85) return 'excelente';
  if (score > 0.7) return 'buena';
  if (score > 0.5) return 'regular';
  return 'baja';
}

// Solicitar adopción
const solicitarAdopcion = async (req, res) => {
  try {
    const { mascotaId } = req.params;
    const usuarioId = req.usuario.id;

    const mascota = await db.Mascota.findByPk(mascotaId);
    if (!mascota) {
      return res.status(404).json({ error: 'Mascota no encontrada' });
    }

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

    const solicitud = await db.Adopcion.create({
      mascotaId,
      usuarioId,
      estado: 'pendiente'
    });

    res.status(201).json(solicitud);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Aprobar/rechazar adopción
const procesarAdopcion = async (req, res) => {
  try {
    const { id } = req.params;
    const { accion, comentarios } = req.body;
    const fundacionId = req.usuario.id;

    const solicitud = await db.Adopcion.findByPk(id, {
      include: [{
        model: db.Mascota,
        as: 'mascota',
        where: { usuarioId: fundacionId }
      }]
    });

    if (!solicitud) {
      return res.status(404).json({ error: 'Solicitud no encontrada o no autorizada' });
    }

    if (solicitud.estado !== 'pendiente') {
      return res.status(400).json({ error: 'La solicitud ya fue procesada' });
    }

    const nuevoEstado = accion === 'aprobar' ? 'aprobada' : 'rechazada';
    
    await db.Adopcion.update({
      estado: nuevoEstado,
      fechaAprobacion: new Date(),
      comentarios
    }, { where: { id } });

    if (nuevoEstado === 'aprobada') {
      // Actualizar estado de la mascota
      await db.Mascota.update(
        { estado: 'adoptado' },
        { where: { id: solicitud.mascotaId } }
      );
    }

    res.json({ mensaje: `Solicitud ${nuevoEstado} correctamente` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const adoptarMascota = async (req, res) => {
  try {
    const mascotaId = req.params.id;
    const usuarioId = req.usuario.id;

    const nuevoFormulario = await AdoptanteForm.create({
      mascotaId,
      usuarioId
    });

    res.status(201).json(nuevoFormulario);
  } catch (error) {
    console.error('Error al guardar formulario:', error);
    res.status(500).json({ error: 'Error al guardar formulario de adopción' });
  }
};


module.exports = {
  guardarFormularioAdopcion,
  obtenerRazas,
  obtenerMascotasRecomendadas,
  procesarAdopcion,
  solicitarAdopcion,
  adoptarMascota
};