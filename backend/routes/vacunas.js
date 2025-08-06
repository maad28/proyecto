// routes/vacunas.js
const express = require('express');
const router = express.Router();
const { registrarVacuna, eliminarVacunasPorMascota } = require('../controllers/vacunaController');
const { verificarToken } = require('../middleware/authMiddleware');

router.post('/', verificarToken, registrarVacuna);
router.delete('/mascota/:id', verificarToken, eliminarVacunasPorMascota);

module.exports = router;
