const db = require('../models');
const Vacuna = db.Vacuna;

// Registrar vacuna
const registrarVacuna = async (req, res) => {
  try {
    const nuevaVacuna = await Vacuna.create(req.body);
    res.status(201).json(nuevaVacuna);
  } catch (error) {
    console.error('Error al registrar vacuna:', error);
    res.status(500).json({ error: 'Error al registrar la vacuna' });
  }
};

// Obtener todas las vacunas (opcional)
const obtenerVacunas = async (req, res) => {
  try {
    const vacunas = await Vacuna.findAll();
    res.json(vacunas);
  } catch (error) {
    console.error('Error al obtener vacunas:', error);
    res.status(500).json({ error: 'Error al obtener las vacunas' });
  }
};

// Eliminar una vacuna (opcional)
const eliminarVacunasPorMascota = async (req, res) => {
  const mascotaId = req.params.id;

  try {
    const cantidadEliminadas = await Vacuna.destroy({
      where: { mascotaId }
    });

    if (cantidadEliminadas === 0) {
      return res.status(200).json({ mensaje: 'No se encontraron vacunas para esta mascota.' });
    }

    res.json({
      mensaje: `Vacunas eliminadas correctamente para la mascota ${mascotaId}`,
      cantidad: cantidadEliminadas
    });
  } catch (error) {
    console.error('Error al eliminar vacunas:', error);
    res.status(500).json({ mensaje: 'Error al eliminar vacunas' });
  }
};

module.exports = {
  registrarVacuna,
  obtenerVacunas,
  eliminarVacunasPorMascota
};
