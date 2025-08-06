import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder, MinMaxScaler
from sklearn.model_selection import train_test_split
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Dropout
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping
from sqlalchemy import create_engine
import os
from dotenv import load_dotenv
import joblib
import logging

# Configuración
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
load_dotenv()

MODEL_DIR = 'ml_services/models'
os.makedirs(MODEL_DIR, exist_ok=True)

def get_db_connection():
    """Conexión a la base de datos usando variables de entorno"""
    DB_USER = os.getenv('DB_USER', 'root')
    DB_PASS = os.getenv('DB_PASSWORD', '')
    DB_HOST = os.getenv('DB_HOST', 'localhost')
    DB_NAME = os.getenv('DB_NAME', 'adopcion_mascotas')
    
    engine = create_engine(f'mysql+pymysql://{DB_USER}:{DB_PASS}@{DB_HOST}/{DB_NAME}')
    return engine.connect()

def load_training_data(conn):
    """Carga datos de entrenamiento desde la base de datos"""
    try:
        # Obtener formularios con sus estados de adopción
        query = """
        SELECT 
            af.*, 
            m.especie as mascota_especie, 
            m.size as mascota_size,
            m.edad as mascota_edad,
            m.raza as mascota_raza,
            m.temperamento as mascota_temperamento,
            m.atencionMedica as mascota_atencionMedica,
            CASE WHEN a.estado = 'aprobada' THEN 1 ELSE 0 END as es_compatible
        FROM adoptante_forms af
        JOIN mascotas m ON af.mascotaId = m.id
        LEFT JOIN adopciones a ON a.mascotaId = m.id AND a.usuarioId = af.usuarioId
        WHERE a.id IS NOT NULL
        """
        return pd.read_sql(query, conn)
        
    except Exception as e:
        logger.error(f"Error cargando datos: {str(e)}")
        raise

def preprocess_data(data):
    """Preprocesamiento de los datos para el modelo"""
    # Columnas a usar (basado en tus tablas)
    features = [
        'especie', 'size', 'edad', 'raza', 'residencia',
        'temperamento', 'atencionMedica', 'alergias', 'kids',
        'mascota_especie', 'mascota_size', 'mascota_edad',
        'mascota_raza', 'mascota_temperamento', 'mascota_atencionMedica'
    ]
    
    df = data[features + ['es_compatible']].copy()
    df.dropna(inplace=True)
    
    # Codificar variables categóricas
    encoders = {}
    categorical_cols = ['especie', 'size', 'raza', 'temperamento', 'residencia', 
                      'atencionMedica', 'alergias', 'kids', 'mascota_especie',
                      'mascota_size', 'mascota_raza', 'mascota_temperamento']
    
    for col in categorical_cols:
        encoders[col] = LabelEncoder()
        df[col] = encoders[col].fit_transform(df[col])
    
    # Normalizar edades
    scaler = MinMaxScaler()
    df['edad'] = scaler.fit_transform(df[['edad']])
    df['mascota_edad'] = scaler.fit_transform(df[['mascota_edad']])
    
    # Guardar preprocesadores
    joblib.dump(encoders, f'{MODEL_DIR}/encoders.joblib')
    joblib.dump(scaler, f'{MODEL_DIR}/scaler.joblib')
    
    return train_test_split(
        df.drop('es_compatible', axis=1),
        df['es_compatible'],
        test_size=0.2,
        random_state=42
    )

def build_model(input_shape):
    """Construye el modelo de red neuronal"""
    model = Sequential([
        Dense(128, activation='relu', input_shape=(input_shape,)),
        Dropout(0.3),
        Dense(64, activation='relu'),
        Dropout(0.2),
        Dense(32, activation='relu'),
        Dense(1, activation='sigmoid')
    ])
    
    model.compile(
        optimizer=Adam(learning_rate=0.001),
        loss='binary_crossentropy',
        metrics=['accuracy', tf.keras.metrics.Precision(), tf.keras.metrics.Recall()]
    )
    
    return model

def train_model():
    """Función principal para entrenar el modelo"""
    try:
        logger.info("Conectando a la base de datos...")
        conn = get_db_connection()
        
        logger.info("Cargando datos...")
        data = load_training_data(conn)
        conn.close()
        
        logger.info(f"Datos cargados: {len(data)} registros")
        logger.info("Preprocesando datos...")
        X_train, X_test, y_train, y_test = preprocess_data(data)
        
        logger.info("Construyendo modelo...")
        model = build_model(X_train.shape[1])
        
        logger.info("Iniciando entrenamiento...")
        early_stop = EarlyStopping(monitor='val_loss', patience=5, restore_best_weights=True)
        
        history = model.fit(
            X_train, y_train,
            validation_data=(X_test, y_test),
            epochs=50,
            batch_size=32,
            callbacks=[early_stop],
            verbose=1
        )
        
        logger.info("Guardando modelo...")
        model.save(f'{MODEL_DIR}/pet_recommender.h5')
        
        logger.info("✅ Entrenamiento completado exitosamente")
        return history

    except Exception as e:
        logger.error(f"Error durante el entrenamiento: {str(e)}")
        raise

if __name__ == "__main__":
    train_model()