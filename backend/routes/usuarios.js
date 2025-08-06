const express = require('express');

const router = express.Router();
const {
  obtenerUsuarioActual,
  obtenerUsuarios,
  iniciarSesion,
  registrarUsuario,
  subirFotoUsuario, recuperarContraseña,resetearContraseña
} = require('../controllers/usuarioController');
const { verificarToken } = require('../middleware/authMiddleware');
const multer = require('multer');

const upload = multer({ dest: 'uploads/' });

// Routes
router.post('/', upload.single('foto'), registrarUsuario);
router.post('/login', iniciarSesion);
router.get('/me', verificarToken, obtenerUsuarioActual);
router.post('/:id/foto', verificarToken, upload.single('foto'), subirFotoUsuario);
router.get('/', verificarToken, obtenerUsuarios);  // Fixed typo in verificarToken
router.post('/recuperar', recuperarContraseña);
router.post('/resetear', resetearContraseña);
module.exports = router;