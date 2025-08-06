const multer = require('multer');
const path = require('path');

// Configuración de almacenamiento de Multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Directorio donde se guardarán los archivos subidos
    cb(null, 'uploads/'); // Carpeta 'uploads' en la raíz del proyecto
  },
  filename: function (req, file, cb) {
    // Generar un nombre único para cada archivo usando la fecha y la extensión
    cb(null, Date.now() + path.extname(file.originalname)); // Ejemplo: 1623918237000.jpg
  },
});

// Filtrar el tipo de archivos que se aceptan (puedes modificar los tipos permitidos)
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif']; // Tipos de imagen permitidos
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true); // Aceptar el archivo
  } else {
    cb(new Error('Solo se permiten imágenes de tipo JPEG, PNG o GIF'), false); // Rechazar el archivo
  }
};

// Configuración de Multer
const upload = multer({
  storage: storage,  // Usar la configuración de almacenamiento
  limits: {
    fileSize: 5 * 1024 * 1024,  // Límite de tamaño de archivo (5MB)
  },
  fileFilter: fileFilter,  // Usar el filtro de archivos
});

module.exports = upload;
