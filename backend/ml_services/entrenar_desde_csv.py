import os
import pandas as pd
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers

# ========================
# MAPAS DE CATEGORÍAS
# ========================
map_especie = {'dog': 0, 'cat': 1}
map_size = {'small': 0, 'medium': 1, 'large': 2}
map_si_no = {'no': 0, 'yes': 1}
map_residencia = map_si_no
map_temperamento = {
    'aggressive': 0,
    'funny': 1,
    'sociable': 2,
    'shy': 3,
    'independent': 4
}
map_raza = {
    'labrador': 0, 'golden retriever': 1, 'retriever': 2, 'boxer': 3,
    'german shepherd': 4, 'pitbull': 5, 'shih tzu': 6, 'chihuahua': 7,
    'doberman': 8, 'husky': 9, 'beagle': 10, 'akita': 11, 'dalmatian': 12,
    'mixed': 13, 'samoyedo': 14, 'bernese': 15, 'dachshund': 16,
    'bichon frise': 17, 'yorkshire': 18, 'shar pei': 19, 'fox terrier': 20,
    'bullmastiff': 21, 'papillon': 22, 'pomeranian': 23, 'schnauzer': 24,
    'border collie': 25, 'lhasa apso': 26, 'jack russell': 27,
    'cocker spaniel': 28, 'australian shepherd': 29, 'great dane': 30,
    'unknown': 99
}


def cod(val, mapa):
    return mapa.get(str(val).strip().lower(), mapa.get('unknown', 0))

# ========================
# CARGA DE CSV
# ========================
csv_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'data.csv')
df = pd.read_csv(csv_path)

# ========================
# PREPROCESAMIENTO
# ========================
X = df.drop(columns=["resultado"]).copy()

for col in X.columns:
    if "especie" in col:
        X[col] = X[col].apply(lambda x: cod(x, map_especie))
    elif "esterilizacion" in col or "alergias" in col or "kids" in col or "atencionMedica" in col:
        X[col] = X[col].apply(lambda x: cod(x, map_si_no))
    elif "temperamento" in col:
        X[col] = X[col].apply(lambda x: cod(x, map_temperamento))
    elif "raza" in col:
        X[col] = X[col].apply(lambda x: cod(x, map_raza))
    elif "edad" in col:
        X[col] = X[col] / 240.0  # Escalar edad a rango [0-1]

y = df["resultado"].values

# Mezcla aleatoria
indices = np.arange(X.shape[0])
np.random.shuffle(indices)
X = X.values[indices]
y = y[indices]

# ========================
# ARQUITECTURA DEL MODELO
# ========================
model = tf.keras.Sequential([
    layers.Input(shape=(X.shape[1],)),
    layers.Dense(128, activation='relu'),
    layers.Dropout(0.3),
    layers.Dense(64, activation='relu'),
    layers.BatchNormalization(),
    layers.Dense(1, activation='sigmoid')
])

model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
model.fit(X, y, epochs=20, validation_split=0.2)

# ========================
# GUARDAR MODELO
# ========================
model_path = os.path.join(os.path.dirname(__file__), 'models', 'recomendacion_model.h5')
os.makedirs(os.path.dirname(model_path), exist_ok=True)
model.save(model_path)
print(f"✅ Modelo entrenado y guardado en: {model_path}")
