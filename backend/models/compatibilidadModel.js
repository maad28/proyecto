// models/compatibilidadModel.js

const compatibilidadModel = {
  // Función para calcular la compatibilidad
  calcular: (formulario, mascota) => {
    let matchingCount = 0;

    // Compara cada atributo entre el formulario de adopción y la mascota
    if (formulario.especie === mascota.especie) {
      matchingCount += 1;
    }
    if (formulario.size === mascota.size) {
      matchingCount += 1;
    }
    if (formulario.edad === mascota.edad) {
      matchingCount += 1;
    }
    if (formulario.raza === mascota.raza) {
      matchingCount += 1;
    }
    if (formulario.temperamento === mascota.temperamento) {
      matchingCount += 1;
    }
    if (formulario.atencionMedica === mascota.atencionMedica) {
      matchingCount += 1;
    }

    // Determina el nivel de compatibilidad según cuántos atributos coinciden
    let compatibilidad = 0;

    // Si todas las cualidades coinciden, la compatibilidad es total (100%)
    if (matchingCount === 6) {
      compatibilidad = 1; // 100% de compatibilidad
    } 
    // Si al menos 3 cualidades coinciden, es una alta compatibilidad
    else if (matchingCount >= 3) {
      compatibilidad = 0.75; // 75% de compatibilidad
    } 
    // Si menos de 3 cualidades coinciden, es baja compatibilidad
    else {
      compatibilidad = 0.5; // 50% de compatibilidad
    }

    return compatibilidad; // Retorna el porcentaje de compatibilidad
  }
};

module.exports = compatibilidadModel;
