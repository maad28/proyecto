import pandas as pd
import numpy as np
import random
from faker import Faker
from mapeos import *

# Configuración inicial
fake = Faker()
np.random.seed(42)
random.seed(42)
n_samples = 15000

# Mapeos inversos para generación de datos
inv_map_especie = {v: k for k, v in map_especie.items()}
inv_map_size = {v: k for k, v in map_size.items()}
inv_map_si_no = {v: k for k, v in map_si_no.items()}
inv_map_temperamento = {v: k for k, v in map_temperamento.items()}
inv_map_raza = {v: k for k, v in map_raza.items() if k != 'unknown'}
inv_map_nivel_energia = {v: k for k, v in map_nivel_energia.items()}
inv_map_estilo_vida = {v: k for k, v in map_estilo_vida.items()}
inv_map_nivel_recursos = {v: k for k, v in map_nivel_recursos.items()}
inv_map_tiempo_dedicacion = {v: k for k, v in map_tiempo_dedicacion.items()}

# Funciones de generación de datos
def generar_formulario():
    especie = random.choice(list(map_especie.keys()))
    raza = random.choice([r for r in map_raza.keys() if r != 'unknown'])
    size = random.choice(list(map_size.keys()))
    
    return {
        'especie': especie,
        'size': size,
        'edad': random.randint(12, 240),  # 1-20 años en meses
        'alquilerResidencia': random.choice(list(map_si_no.keys())),
        'esterilizacion': random.choice(list(map_si_no.keys())),
        'alergias': random.choice(list(map_si_no.keys())),
        'kids': random.choice(list(map_si_no.keys())),
        'temperamento': random.choice(list(map_temperamento.keys())),
        'atencionMedica': random.choice(list(map_si_no.keys())),
        'raza': raza,
        'nivelRecursos': random.choice(list(map_nivel_recursos.keys())),
        'estiloVida': random.choice(list(map_estilo_vida.keys())),
        'tiempoDedicacion': random.choice(list(map_tiempo_dedicacion.keys()))
    }

def generar_mascota(formulario=None):
    if formulario:
        # Generar mascota compatible (50% de probabilidad)
        if random.random() > 0.5:
            especie = formulario['especie']
            size = formulario['size']
            temperamento = formulario['temperamento']
            raza = formulario['raza'] if random.random() > 0.3 else random.choice(list(map_raza.keys()))
            esterilizacion = formulario['esterilizacion'] if random.random() > 0.7 else random.choice(list(map_si_no.keys()))
            atencionMedica = formulario['atencionMedica'] if random.random() > 0.7 else random.choice(list(map_si_no.keys()))
            tiempoDedicacion = formulario['tiempoDedicacion'] if random.random() > 0.7 else random.choice(list(map_tiempo_dedicacion.keys()))
            nivelRecursos = formulario['nivelRecursos'] if random.random() > 0.7 else random.choice(list(map_nivel_recursos.keys()))
            
            # Edad compatible (±12 meses)
            edad = formulario['edad'] + random.randint(-12, 12)
            edad = max(1, min(edad, 240))
        else:
            especie = random.choice(list(map_especie.keys()))
            size = random.choice(list(map_size.keys()))
            temperamento = random.choice(list(map_temperamento.keys()))
            raza = random.choice(list(map_raza.keys()))
            esterilizacion = random.choice(list(map_si_no.keys()))
            atencionMedica = random.choice(list(map_si_no.keys()))
            tiempoDedicacion = random.choice(list(map_tiempo_dedicacion.keys()))
            nivelRecursos = random.choice(list(map_nivel_recursos.keys()))
            edad = random.randint(1, 240)
    else:
        especie = random.choice(list(map_especie.keys()))
        size = random.choice(list(map_size.keys()))
        temperamento = random.choice(list(map_temperamento.keys()))
        raza = random.choice(list(map_raza.keys()))
        esterilizacion = random.choice(list(map_si_no.keys()))
        atencionMedica = random.choice(list(map_si_no.keys()))
        tiempoDedicacion = random.choice(list(map_tiempo_dedicacion.keys()))
        nivelRecursos = random.choice(list(map_nivel_recursos.keys()))
        edad = random.randint(1, 240)
    
    return {
        'especie': especie,
        'size': size,
        'edad': edad,
        'esterilizacion': esterilizacion,
        'temperamento': temperamento,
        'atencionMedica': atencionMedica,
        'raza': raza,
        'tiempoDedicacion': tiempoDedicacion,
        'nivelRecursos': nivelRecursos
    }

def calcular_resultado(form, masc):
    coincidencias = contar_coincidencias(form, masc)
    
    # Reglas de compatibilidad
    if coincidencias == 12:
        return 1
    
    # Penalizaciones por incompatibilidades importantes
    score = 0.5  # Puntuación base
    
    # Compatibilidad de especie
    if form['especie'] == masc['especie']:
        score += 0.2
    else:
        score -= 0.3
    
    # Compatibilidad de tamaño
    size_diff = abs(map_size[form['size']] - map_size[masc['size']])
    score -= size_diff * 0.1
    
    # Compatibilidad de temperamento
    if form['temperamento'] == masc['temperamento']:
        score += 0.15
    
    # Compatibilidad de estilo de vida
    vida_diff = abs(map_estilo_vida[form['estiloVida']] - map_tiempo_dedicacion[masc['tiempoDedicacion']])
    score -= vida_diff * 0.05
    
    # Compatibilidad de recursos
    recursos_diff = abs(map_nivel_recursos[form['nivelRecursos']] - map_nivel_recursos[masc['nivelRecursos']])
    score -= recursos_diff * 0.05
    
    # Edad (preferencia por mascotas jóvenes)
    edad_score = 1 - (masc['edad'] / 240) * 0.2
    score += edad_score
    
    # Ajustar score entre 0 y 1
    score = max(0, min(1, score))
    
    # Umbral para considerar compatible (60%)
    return 1 if score >= 0.6 else 0

# Generación del dataset
data = []
for _ in range(n_samples):
    form = generar_formulario()
    masc = generar_mascota(form)
    resultado = calcular_resultado(form, masc)
    
    # Crear fila del dataset
    row = {
        **{f'form_{k}': v for k, v in form.items()},
        **{f'masc_{k}': v for k, v in masc.items()},
        'resultado': resultado
    }
    data.append(row)

# Convertir a DataFrame
df = pd.DataFrame(data)

# Reordenar columnas para que resultado esté al final
cols = [c for c in df.columns if c != 'resultado'] + ['resultado']
df = df[cols]

# Guardar a CSV
df.to_csv('datos_entrenamiento_mascotas.csv', index=False)
print("Dataset generado con éxito!")