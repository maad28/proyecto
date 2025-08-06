import os
import pandas as pd
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers
from mapeos import *

# ========================
# CARGA DE CSV
# ========================
csv_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'datan.csv')
df = pd.read_csv(csv_path)

# ========================
# PREPROCESAMIENTO
# ========================
X = df.drop(columns=["resultado"]).copy()

for col in X.columns:
    if "especie" in col:
        X[col] = X[col].apply(lambda x: cod(x, map_especie))
    elif "size" in col:
        X[col] = X[col].apply(lambda x: cod(x, map_size))
    elif "esterilizacion" in col or "alergias" in col or "kids" in col or "atencionMedica" in col or "alquilerResidencia" in col:
        X[col] = X[col].apply(lambda x: cod(x, map_si_no))
    elif "temperamento" in col:
        X[col] = X[col].apply(lambda x: cod(x, map_temperamento))
    elif "raza" in col:
        X[col] = X[col].apply(lambda x: cod(x, map_raza))
    elif "edad" in col:
        X[col] = X[col] / 240.0  # Edad normalizada
    elif "estiloVida" in col:  # usamos estiloVida para ambos
        X[col] = X[col].apply(lambda x: cod(x, map_estilo_vida))
    elif "nivelRecursos" in col:
        X[col] = X[col].apply(lambda x: cod(x, map_nivel_recursos))
    elif "tiempoDedicacion" in col:
        X[col] = X[col].apply(lambda x: cod(x, map_tiempo_dedicacion))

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
