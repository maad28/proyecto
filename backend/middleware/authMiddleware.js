const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Token no proporcionado' });
  }

  const token = authHeader.split(' ')[1];
  
  jwt.verify(token, process.env.JWT_SECRET_KEY || 'fallback-secret', (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Token inválido' });
    }

    req.usuario = {
      id: decoded.id,
      role: decoded.role,
      email: decoded.email
    };
    next();
  });
};

const esFundacion = (req, res, next) => {
  if (req.usuario.role !== 'fundación') {
    return res.status(403).json({ error: 'Acceso restringido a fundaciones' });
  }
  next();
};

const esAdoptante = (req, res, next) => {
  if (req.usuario.role !== 'adoptante') {
    return res.status(403).json({ error: 'Acceso restringido a adoptantes' });
  }
  next();
};

module.exports = {
  verificarToken,
  esFundacion,
  esAdoptante
};