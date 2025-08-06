const { spawn } = require('child_process');
const path = require('path');

function obtenerRecomendaciones(formulario, mascotas) {
  return new Promise((resolve, reject) => {
    const python = spawn('python', [path.join(__dirname, '../ml_services/recomendador.py')]);

    const input = JSON.stringify({ formulario, mascotas });

    let output = '';
    let errorOutput = '';

    python.stdin.write(input);
    python.stdin.end();

    python.stdout.on('data', (data) => {
      output += data.toString();
    });

    python.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    python.on('close', (code) => {
      if (code !== 0 || errorOutput) {
        console.error('Error en el script Python:', errorOutput);
        return reject('Error al ejecutar el script Python');
      }

      try {
        const resultado = JSON.parse(output);
        resolve(resultado);
      } catch (error) {
        console.error('Error al parsear JSON:', output);
        reject('Error al parsear resultado del modelo');
      }
    });
  });
}

module.exports = { obtenerRecomendaciones };
