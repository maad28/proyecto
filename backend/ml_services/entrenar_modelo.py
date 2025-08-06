import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import tensorflow as tf
from tensorflow.keras import layers

# Generador de datos simulados
def generar_datos(n=1000):
    especies = ['perro']
    sizes = ['small', 'medium', 'large']
    edades = list(range(1, 20))
    razas = ['labrador', 'mestizo', 'pitbull', 'salchicha']
    residencias = ['grande', 'pequeno']
    kids = ['si', 'no']
    esterilizacion = ['si', 'no']
    alergias = ['sí', 'no']
    temperamentos = ['aggressive', 'funny', 'sociable', 'shy', 'independent']
    atencion = ['sí', 'no']

    data = []
    for _ in range(n):
        form = {
            'form_especie': np.random.choice(especies),
            'form_size': np.random.choice(sizes),
            'form_edad': np.random.choice(edades),
            'form_raza': np.random.choice(razas),
            'form_residencia': np.random.choice(residencias),
            'form_kids': np.random.choice(kids),
            'form_esterilizacion': np.random.choice(esterilizacion),
            'form_alergias': np.random.choice(alergias),
            'form_temperamento': np.random.choice(temperamentos),
            'form_atencionMedica': np.random.choice(atencion)
        }

        mascota = {
            'masc_especie': form['form_especie'],
            'masc_size': np.random.choice(sizes),
            'masc_edad': np.random.choice(edades),
            'masc_raza': np.random.choice(razas),
            'masc_residencia': np.random.choice(residencias),
            'masc_temperamento': np.random.choice(temperamentos),
            'masc_atencionMedica': np.random.choice(atencion)
        }

        match = int(
            form['form_raza'] == mascota['masc_raza'] and
            abs(form['form_edad'] - mascota['masc_edad']) <= 2 and
            form['form_residencia'] == mascota['masc_residencia']
        )

        row = {**form, **mascota, 'match': match}
        data.append(row)

    return pd.DataFrame(data)

# Crear datos
df = generar_datos(1000)

# Codificación de variables categóricas
label_encoders = {}
for col in df.columns:
    if df[col].dtype == 'object':
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col])
        label_encoders[col] = le

# Separar variables
X = df.drop('match', axis=1)
y = df['match']

# División de datos
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Modelo
model = tf.keras.Sequential([
    layers.Input(shape=(X.shape[1],)),
    layers.Dense(64, activation='relu'),
    layers.Dense(32, activation='relu'),
    layers.Dense(1, activation='sigmoid')
])

model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])

# Entrenamiento
model.fit(X_train, y_train, epochs=15, validation_split=0.2)

# Guardar modelo
model.save('models/recomendacion_model.h5')
print("✅ Modelo guardado como recomendacion_model.h5")
