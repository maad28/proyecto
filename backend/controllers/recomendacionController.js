const { spawn } = require('child_process');
const path = require('path');
const { Mascota } = require('../models'); // Asegúrate de importar el modelo si no lo has hecho


const obtenerMascotasDesdeBD = async () => {
  try {
    const mascotas = await Mascota.findAll({
      where: { estado: 'disponible' }
    });

    return mascotas.map(m => m.toJSON());
  } catch (error) {
    console.error('Error al obtener mascotas desde BD:', error.message);
    throw error;
  }
};

const obtenerRecomendaciones = async (req, res) => {
  try {
    const { formulario } = req.body;

    if (!formulario) {
      return res.status(400).json({ error: 'Faltan datos del formulario' });
    }

    const mascotas = await obtenerMascotasDesdeBD();

    const scriptPath = path.join(__dirname, '../ml_services/recomendador.py');
    const pythonProcess = spawn('C:/Users/tompi/proyecto/backend/myenv2/Scripts/python.exe',[scriptPath]);

    const inputData = JSON.stringify({ formulario, mascotas });

    let outputData = '';
    let errorData = '';

    pythonProcess.stdin.write(inputData);
    pythonProcess.stdin.end();

    pythonProcess.stdout.on('data', (data) => {
      outputData += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      errorData += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0 || errorData) {
        console.error('Error en script Python:', errorData);
        return res.status(500).json({ error: 'Error al generar recomendaciones' });
      }

      try {
        const recomendaciones = JSON.parse(outputData);
        res.json(recomendaciones);
      } catch (e) {
        console.error('Error al parsear JSON:', e.message);
        res.status(500).json({ error: 'Error al interpretar respuesta del modelo' });
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};


module.exports = { obtenerRecomendaciones,obtenerMascotasDesdeBD };
