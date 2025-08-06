const express = require('express');
const { Mascota, AdoptanteForm } = require('../models'); // 👈 asegúrate de importar Formulario
const router = express.Router();
const db = require('../models');
/* const { obtenerRecomendaciones } = require('../controllers/recomendacionController');
 */

const {
  guardarFormularioAdopcion,
  obtenerRazas,
  obtenerMascotasRecomendadas
} = require('../controllers/adoptanteController');
const { verificarToken } = require('../middleware/authMiddleware');

// Verifica que los controladores existen antes de usarlos
console.log({
  guardar: typeof guardarFormularioAdopcion,
  razas: typeof obtenerRazas,
  recomendadas: typeof obtenerMascotasRecomendadas
});

// Registrar formulario de adopción
router.post('/formulario-adopcion', guardarFormularioAdopcion);
router.get('/formulario', verificarToken, async (req, res) => {
  try {
    const formulario = await db.AdoptanteForm.findOne({
      where: { usuarioId: req.usuario.id }
    });

    if (!formulario) {
      return res.status(404).json({ error: 'Formulario no encontrado' });
    }

    res.json(formulario);
  } catch (error) {
    console.error('Error al obtener formulario:', error);
    res.status(500).json({ error: 'Error al obtener formulario' });
  }
});

// Obtener razas (GET)
router.get('/razas', obtenerRazas);


// Obtener mascotas recomendadas (GET)
/* router.get('/mascotas/recomendadas',verificarToken, obtenerMascotasRecomendadas);
 */
router.post('/mascotas/recomendadas', verificarToken, async (req, res) => {
  try {
    const formulario = req.body;
    if (!formulario || !formulario.especie || !formulario.usuarioId) {
      return res.status(400).json({ error: 'Formulario incompleto' });
    }

    const mascotas = await Mascota.findAll({
      where: { estado: 'disponible' }
    });

  const recomendaciones = await obtenerMascotasRecomendadas(formulario, mascotas);
    res.json(recomendaciones);
  } catch (err) {
    console.error('Error en /mascotas/recomendadas:', err.message);
    res.status(500).json({ error: 'Error al generar recomendaciones' });
  }
});

router.get('/recomendaciones/:usuarioId', verificarToken, async (req, res) => {
  try {
    // Verificar que el usuario solo acceda a sus propias recomendaciones
    if (req.usuario.id !== parseInt(req.params.usuarioId)) {
      return res.status(403).json({ success: false, error: 'No autorizado' });
    }

    const formulario = await AdoptanteForm.findOne({
  where: { usuarioId: req.params.usuarioId }
});

    
    if (!formulario) {
      return res.status(404).json({ 
        success: false, 
        error: 'Completa el formulario de adopción primero' 
      });
    }
    
    const mascotas = await Mascota.findAll({
      where: { estado: 'disponible' }
      
    });
    
    const recomendaciones = await obtenerMascotasRecomendadas(formulario, mascotas);
    
    res.json({
      success: true,
      data: {
        mejorOpcion: recomendaciones.mejorOpcion,
        otrasOpciones: recomendaciones.otrasOpciones
      }
    });
    
  } catch (error) {
    console.error('Error en recomendaciones:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener recomendaciones'
    });
  }
});

router.get('/mascotas/recomendadas/count', verificarToken, async (req, res) => {
  try {
    console.log('Iniciando conteo de recomendaciones para usuario:', req.usuario.id);
    
    const formulario = await AdoptanteForm.findOne({
      where: { usuarioId: req.usuario.id }
    });

    if (!formulario) {
      console.log('Formulario no encontrado para usuario:', req.usuario.id);
      return res.status(404).json({ error: 'Formulario no encontrado. Completa el formulario de adopción primero.' });
    }

    console.log('Formulario encontrado:', formulario.id);
    
    const mascotas = await Mascota.findAll({
      where: { estado: 'disponible' }
    });

    console.log(`Mascotas disponibles encontradas: ${mascotas.length}`);
    
    const recomendaciones = await obtenerMascotasRecomendadas(formulario, mascotas);
    console.log('Recomendaciones generadas:', {
      mejorOpcion: !!recomendaciones.mejorOpcion,
      otrasOpciones: recomendaciones.otrasOpciones?.length || 0
    });

    const total = (recomendaciones.mejorOpcion ? 1 : 0) + (recomendaciones.otrasOpciones?.length || 0);
    console.log('Total de recomendaciones:', total);

    res.json({ count: total });
  } catch (error) {
    console.error('Error detallado en /mascotas/recomendadas/count:', {
      message: error.message,
      stack: error.stack,
      fullError: JSON.stringify(error, Object.getOwnPropertyNames(error))
    });
    res.status(500).json({ 
      error: 'Error al contar recomendaciones',
      details: error.message 
    });
  }
});

// Contar mascotas adoptadas por el usuario
router.get('/mascotas/adoptadas/count', verificarToken, async (req, res) => {
  try {
    const count = await db.Adopcion.count({
      where: {
        usuarioId: req.usuario.id,
        estado: 'aprobada'
      }
    });
    res.json({ count });
  } catch (error) {
    console.error('Error al contar mascotas adoptadas:', error);
    res.status(500).json({ error: 'Error al contar mascotas adoptadas' });
  }
});

router.put('/formulario/:id', verificarToken, async (req, res) => {
  try {
    const { id } = req.params;

    const formulario = await db.AdoptanteForm.findByPk(id);

    if (!formulario) {
      return res.status(404).json({ error: 'Formulario no encontrado' });
    }

    // Solo permitir que el dueño del formulario lo edite
    if (formulario.usuarioId !== req.usuario.id) {
      return res.status(403).json({ error: 'No autorizado' });
    }

    await formulario.update(req.body);
    res.json({ success: true, formulario });
  } catch (error) {
    console.error('Error al actualizar formulario:', error);
    res.status(500).json({ error: 'Error al actualizar formulario' });
  }
});


module.exports = router;