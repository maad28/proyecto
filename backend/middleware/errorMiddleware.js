// Middleware para manejar errores
const errorMiddleware = (err, req, res, next) => {
  console.error(err); // Imprimir el error en consola

  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  // Si el error no tiene un statusCode, lo tratamos como un error general
  return res.status(500).json({ error: 'Algo salió mal' });
};

module.exports = errorMiddleware;
