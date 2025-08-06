import tensorflow as tf
import numpy as np

# Cargar el modelo previamente guardado
model = tf.keras.models.load_model("C:/Users/tompi/proyecto/backend/modelst/pet_adoption_model.h5")

# Verificar la arquitectura del modelo
model.summary()

# Datos del adoptante (preferencias)
preferred_species = 1  # "cat"
preferred_size = 1     # "medium"
preferred_energy = 2   # "high"
preferred_sociability = 1  # "medium"
preferred_age = 30     # Edad preferida

# Datos de la mascota
species = 1            # "cat"
age = 5                # Edad de la mascota
size = 1               # "medium"
energy = 2             # "high"
sociability = 1        # "medium"
breed = 3              # Raza arbitraria (esto puede ser codificado de forma similar)

# Crear el vector de entrada (concatenando las preferencias del adoptante y las características de la mascota)
input_data = np.array([[
    preferred_species,    # Preferencia de especie
    preferred_size,       # Preferencia de tamaño
    preferred_energy,     # Preferencia de energía
    preferred_sociability, # Preferencia de sociabilidad
    preferred_age,        # Preferencia de edad
    species,              # Especie de la mascota
    age,                  # Edad de la mascota
    size,                 # Tamaño de la mascota
    energy,               # Energía de la mascota
    sociability,          # Sociabilidad de la mascota
    breed                 # Raza de la mascota
]])

# Realizar la predicción
prediction = model.predict(input_data)

# Mostrar la predicción
print("Predicción de compatibilidad:", prediction[0][0])

# Interpretación de la predicción
if prediction[0][0] > 0.5:
    print("La mascota es compatible con el adoptante.")
else:
    print("La mascota no es compatible con el adoptante.")
