const db = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Registrar un nuevo usuario
const registrarUsuario = async (req, res) => {
  try {
    // Let the model hooks handle the password hashing
    const usuario = await db.Usuario.create({
      ...req.body,
      foto: req.file ? `/uploads/${req.file.filename}` : null
    });

    res.status(201).json(usuario);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const iniciarSesion = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    const usuario = await db.Usuario.scope('withPassword').findOne({
      where: { email }
    });

    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Use the instance method you defined in the model
    const validPassword = await usuario.validarPassword(password);
    
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, role: usuario.role, nombre: usuario.nombre },
      process.env.JWT_SECRET_KEY || 'fallback-secret',
      { expiresIn: '1h' }
    );

    return res.json({ 
      token, 
      id: usuario.id, 
      role: usuario.role,
      nombre: usuario.nombre
    });

  } catch (error) {
    console.error('Error en inicio de sesión:', error);
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Obtener el usuario actual usando el token JWT
const obtenerUsuarioActual = async (req, res) => {
  try {
    // Acceder al usuario usando el id en el token (req.usuario.id debería estar definido por un middleware)
    const usuario = await db.Usuario.findByPk(req.usuario.id, {
      attributes: { exclude: ['password'] } // Excluir la contraseña del objeto de usuario
    });

    res.json(usuario); // Retornar los detalles del usuario
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// Subir/actualizar foto de perfil
const subirFotoUsuario = async (req, res) => {
  try {
    const usuario = await db.Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

    // Verificar que el usuario solo pueda actualizar su propia foto
    if (usuario.id !== req.usuario.id) {
      return res.status(403).json({ error: 'No autorizado' });
    }

    // Actualizar la foto de perfil
    usuario.foto = req.file ? `/uploads/${req.file.filename}` : null;
    await usuario.save();

    res.json(usuario);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los usuarios (solo para administradores)
const obtenerUsuarios = async (req, res) => {
  try {
    if (req.usuario.role !== 'admin') {
      return res.status(403).json({ error: 'No autorizado' });
    }

    const fundaciones = await db.Usuario.findAll({
      where: { role: 'fundación' },
      include: [
        {
          model: db.Mascota,
          as: 'mascotas',
          attributes: ['id', 'nombre', 'estado','raza']
        }
      ],
      attributes: { exclude: ['password'] }
    });

    const adoptantes = await db.Usuario.findAll({
      where: { role: 'adoptante' },
      include: [
        {
          model: db.Mascota,
          as: 'mascotas',
          attributes: ['id', 'nombre', 'estado']
        },
        {
          model: db.AdoptanteForm,
          as: 'formularios',
          attributes: ['id','alergias', 'especie', 'size', 'edad', 'raza', 'temperamento', 'atencionMedica']
          }
      ],
      attributes: { exclude: ['password'] }
    });

    res.json({ fundaciones, adoptantes });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ error: error.message });
  }
};

// Recuperar contraseña - enviar email con token
const recuperarContraseña = async (req, res) => {
  try {
    const { email } = req.body;
    const usuario = await db.Usuario.findOne({ where: { email } });

    if (!usuario) {
      return res.status(200).json({ mensaje: 'Si tu correo está registrado, recibirás un email con instrucciones' });
    }

    const token = jwt.sign(
      { id: usuario.id },
      process.env.JWT_RESET_SECRET || 'reset-secret',
      { expiresIn: '1h' }
    );

    const link = `http://localhost:3000/resetear?token=${token}`;

    // Asegúrate de tener esta función en utils/enviarCorreo.js
    const enviarEmail = require('../utils/enviarCorreo');
    await enviarEmail(email, 'Recuperar contraseña', `
      <p>Haz clic en el siguiente enlace para restablecer tu contraseña:</p>
      <a href="${link}">${link}</a>
    `);

    res.json({ mensaje: 'Correo de recuperación enviado.' });
  } catch (error) {
    console.error('Error en recuperación:', error.message);
    res.status(500).json({ error: 'Error al procesar recuperación' });
  }
};

// Resetear contraseña con token
const resetearContraseña = async (req, res) => {
  try {
    const { token, nueva } = req.body;
    const decoded = jwt.verify(token, process.env.JWT_RESET_SECRET || 'reset-secret');

    const hashed = await bcrypt.hash(nueva, 10);
    await db.Usuario.update({ password: hashed }, { where: { id: decoded.id } });

    res.json({ mensaje: 'Contraseña actualizada correctamente.' });
  } catch (error) {
    console.error('Error al resetear contraseña:', error.message);
    res.status(400).json({ error: 'Token inválido o expirado' });
  }
};

module.exports = {
 registrarUsuario,
  iniciarSesion,
  obtenerUsuarioActual,
  subirFotoUsuario,
  obtenerUsuarios,
  recuperarContraseña,
  resetearContraseña
};
