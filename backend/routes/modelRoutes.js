const express = require('express');
const router = express.Router();
const { train } = require('./mlModels/recomendacion/trainer');

let isTraining = false;

router.post('/train', async (req, res) => {
  if (isTraining) {
    return res.status(429).json({ error: 'El modelo ya se está entrenando' });
  }

  isTraining = true;
  
  try {
    // Iniciar entrenamiento en segundo plano
    setTimeout(async () => {
      try {
        await train();
      } catch (error) {
        console.error('Error en entrenamiento:', error);
      } finally {
        isTraining = false;
      }
    }, 0);

    res.json({ message: 'Entrenamiento iniciado en segundo plano' });
  } catch (error) {
    isTraining = false;
    res.status(500).json({ error: error.message });
  }
});

router.get('/train/status', (req, res) => {
  res.json({ isTraining });
});

module.exports = router;