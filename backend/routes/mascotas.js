const express = require('express');
const router = express.Router();
const {
  registrarMascota,
  subirFotoMascota,
  obtenerMascotas,
  obtenerMascotasPorFundacion,
  obtenerRazas,
  obtenerMascotaPorId,actualizarMascota
} = require('../controllers/mascotaController');
const { verificarToken, esFundacion } = require('../middleware/authMiddleware');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.post('/', verificarToken, esFundacion, upload.single('foto'), registrarMascota);
router.post('/:mascotaId/foto', verificarToken, esFundacion, upload.single('foto'), subirFotoMascota);
router.get('/', obtenerMascotas);
router.get('/fundacion', verificarToken, esFundacion, obtenerMascotasPorFundacion);
router.get('/razas', obtenerRazas);
router.get('/:id', obtenerMascotaPorId);
router.put('/:id', verificarToken, upload.single('foto'), actualizarMascota);

module.exports = router;