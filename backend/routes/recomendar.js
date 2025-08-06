const express = require('express');
const { spawn } = require('child_process');
const path = require('path');
const router = express.Router();

router.post('/', (req, res) => {
  const data = JSON.stringify(req.body);
  const pythonScriptPath = path.join(__dirname, '..', 'recomendador.py');

  const python = spawn('python3', [pythonScriptPath]);

  let resultado = '';
  let error = '';

  python.stdin.write(data);
  python.stdin.end();

  python.stdout.on('data', (data) => {
    resultado += data.toString();
  });

  python.stderr.on('data', (data) => {
    error += data.toString();
  });

  python.on('close', (code) => {
    if (code === 0) {
      try {
        const json = JSON.parse(resultado);
        res.json(json);
      } catch (e) {
        res.status(500).json({ error: 'Error al parsear la respuesta del modelo', detalle: e.message });
      }
    } else {
      res.status(500).json({ error: 'Error al ejecutar el modelo', detalle: error });
    }
  });
});

module.exports = router;
