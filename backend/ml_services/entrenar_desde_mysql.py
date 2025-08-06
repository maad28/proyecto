import os
import pandas as pd
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers
from sqlalchemy import create_engine

# ========================
# CONEXIÓN A LA BASE DE DATOS
# ========================
engine = create_engine('mysql+pymysql://root:@localhost/adopcion_mascotas')

# ========================
# CARGA DE DATOS
# ========================
adopciones = pd.read_sql("SELECT * FROM adopciones WHERE estado = 'aprobada'", engine)
formularios = pd.read_sql("SELECT * FROM adoptante_forms", engine)
mascotas = pd.read_sql("SELECT * FROM mascotas", engine)

# ========================
# MAPAS DE CATEGORÍAS
# ========================
map_especie = {'dog': 0, 'cat': 1}
map_size = {'small': 0, 'medium': 1, 'large': 2}
map_residencia = {'small': 0, 'medium': 1, 'large': 2}
map_si_no = {'no': 0, 'yes': 1}
map_temperamento = {
    'aggressive': 0,
    'funny': 1,
    'sociable': 2,
    'shy': 3,
    'independent': 4
}

def cod(val, mapa):
    return mapa.get(str(val).strip().lower(), 0)

# ========================
# FUNCIÓN PARA CONVERTIR FORMULARIO Y MASCOTA A VECTORES
# ========================
def vector(f, m):
    return [
        cod(f['especie'], map_especie),
        cod(f['size'], map_size),
        float(f['edad']) / 12,
        cod(f['residencia'], map_residencia),
        cod(f['esterilizacion'], map_si_no),
        cod(f['alergias'], map_si_no),
        cod(f['kids'], map_si_no),
        cod(f['temperamento'], map_temperamento),
        cod(f['atencionMedica'], map_si_no),

        cod(m['especie'], map_especie),
        cod(m['size'], map_size),
        float(m['edad']) / 12,
        cod(m['residencia'], map_residencia),
        cod(m.get('esterilizacion', 'yes'), map_si_no),
        cod(m['temperamento'], map_temperamento),
        cod(m['atencionMedica'], map_si_no)
    ]

# ========================
# GENERAR DATASET CON EJEMPLOS POSITIVOS Y NEGATIVOS
# ========================
def generar_dataset(adopciones, formularios, mascotas):
    dataset = []

    for _, adop in adopciones.iterrows():
        user_id = adop['usuarioId']
        mascota_id = adop['mascotaId']

        form = formularios[formularios['usuarioId'] == user_id].sort_values('createdAt').iloc[-1]
        masc = mascotas[mascotas['id'] == mascota_id].iloc[0]

        # POSITIVO
        dataset.append((vector(form, masc), 1))

        # NEGATIVOS (ej. 3 al azar que no fueron adoptados por ese usuario)
        negativas = mascotas[
            (mascotas['id'] != mascota_id) &
            (mascotas['estado'] == 'disponible')
        ].sample(n=min(3, len(mascotas) - 1), random_state=42)

        for _, m2 in negativas.iterrows():
            dataset.append((vector(form, m2), 0))

    return dataset

# ========================
# ENTRENAR EL MODELO
# ========================
dataset = generar_dataset(adopciones, formularios, mascotas)
X = np.array([x for x, y in dataset])
y = np.array([y for x, y in dataset])

# Mezclar datos
indices = np.arange(X.shape[0])
np.random.shuffle(indices)
X = X[indices]
y = y[indices]

# Arquitectura del modelo
model = tf.keras.Sequential([
    layers.Input(shape=(X.shape[1],)),
    layers.Dense(64, activation='relu'),
    layers.Dense(32, activation='relu'),
    layers.Dense(1, activation='sigmoid')
])

model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
model.fit(X, y, epochs=15, validation_split=0.2)

# ========================
# GUARDAR MODELO
# ========================
os.makedirs('models', exist_ok=True)
model.save('models/recomendacion_model.h5')
print("✅ Modelo entrenado y guardado como recomendacion_model.h5")
