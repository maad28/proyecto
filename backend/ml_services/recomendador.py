#!/usr/bin/env python3
import os
import sys
import json
import traceback
import numpy as np
import tensorflow as tf
from mapeos import *

os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
tf.get_logger().setLevel('ERROR')

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'models', 'recomendacion_model.h5')

def calcular_detalle_coincidencias(form, masc):
    detalle = {}

    pesos = {
        'raza': 3,
        'especie': 3,
        'edad': None,
        'size': 1,
        'esterilizacion': 1,
        'alergias': 1,
        'kids': 1,
        'temperamento': 3,
        'atencionMedica': 1,
        'nivelRecursos': 2,
        'estiloVida': 3,  # ahora solo estiloVida
        'tiempoDedicacion': 2
    }

    for key, peso in pesos.items():
        if key == 'edad':
            continue
        elif key == 'estiloVida':
            match = cod(form.get('estiloVida'), map_estilo_vida) == cod(masc.get('estiloVida'), map_estilo_vida)
            detalle[key] = {
                'match': match,
                'valor_form': form.get('estiloVida', 'N/A'),
                'valor_masc': masc.get('estiloVida', 'N/A'),
                'peso': peso if match else 0
            }
        else:
            match = str(form.get(key, '')).strip().lower() == str(masc.get(key, '')).strip().lower()
            detalle[key] = {
                'match': match,
                'valor_form': form.get(key, 'N/A'),
                'valor_masc': masc.get(key, 'N/A'),
                'peso': peso if match else 0
            }

    # Edad con peso dinámico
    edad_form = float(form.get('edad', 0))
    edad_masc = float(masc.get('edad', 0))
    diff = abs(edad_form - edad_masc)
    peso_edad = max(0, 3 - (diff / 12))
    detalle['edad'] = {
        'match': True,
        'valor_form': edad_form,
        'valor_masc': edad_masc,
        'peso': round(peso_edad, 2)
    }

    return detalle

def calcular_peso_total(detalle):
    return sum(item['peso'] for item in detalle.values())

def vector(form, masc):
    return np.array([
        cod(form.get('especie'), map_especie),
        cod(form.get('size'), map_size),
        float(form.get('edad', 0)) / 240.0,
        cod(form.get('alquilerResidencia'), map_si_no),
        cod(form.get('esterilizacion'), map_si_no),
        cod(form.get('alergias'), map_si_no),
        cod(form.get('kids'), map_si_no),
        cod(form.get('temperamento'), map_temperamento),
        cod(form.get('atencionMedica'), map_si_no),
        cod(form.get('raza'), map_raza),
        cod(form.get('nivelRecursos'), map_nivel_recursos),
        cod(form.get('estiloVida'), map_estilo_vida),
        cod(form.get('tiempoDedicacion'), map_tiempo_dedicacion),

        cod(masc.get('especie'), map_especie),
        cod(masc.get('size'), map_size),
        float(masc.get('edad', 0)) / 240.0,
        cod(masc.get('esterilizacion'), map_si_no),
        cod(masc.get('temperamento'), map_temperamento),
        cod(masc.get('atencionMedica'), map_si_no),
        cod(masc.get('raza'), map_raza),
        cod(masc.get('tiempoDedicacion'), map_tiempo_dedicacion),
        cod(masc.get('nivelRecursos'), map_nivel_recursos),
        cod(masc.get('estiloVida'), map_estilo_vida)  # mascota
    ]).reshape(1, -1)

def main():
    try:
        model = tf.keras.models.load_model(MODEL_PATH)
        parsed = json.loads(sys.stdin.read())
        formulario = parsed.get('formulario')
        mascotas = parsed.get('mascotas')

        if not formulario or not mascotas:
            raise ValueError("⚠️ Formulario o mascotas no proporcionados")

        resultados = []
        for masc in mascotas:
            detalle = calcular_detalle_coincidencias(formulario, masc)
            peso_total = calcular_peso_total(detalle)
            x = vector(formulario, masc)
            score_modelo = float(model.predict(x, verbose=0)[0][0])

            resultados.append({
                'mascota': masc,
                'score': score_modelo,
                'compatibilidad': f"{score_modelo * 100:.2f}%",
                'detalle_coincidencias': detalle,
                'peso_total': peso_total
            })

        resultados.sort(
            key=lambda x: (
                x['score'],
                x['peso_total'],
                -abs(float(x['detalle_coincidencias']['edad']['valor_form']) -
                     float(x['detalle_coincidencias']['edad']['valor_masc']))
            ),
            reverse=True
        )

        mejor = resultados[0] if resultados else None
        sugerencias = resultados[1:6] if len(resultados) > 1 else []
        recomendadas = [r for r in sugerencias if r['score'] >= 0.6]
        no_recomendadas = [r for r in sugerencias if r['score'] < 0.6]

        print(json.dumps({
            "status": "success",
            "mejor_opcion": mejor,
            "sugerencias": {
                "recomendadas": recomendadas,
                "no_recomendadas": no_recomendadas
            }
        }))
    except Exception as e:
        print(json.dumps({"status": "error", "error": str(e), "traceback": traceback.format_exc()}))
        sys.exit(1)

if __name__ == '__main__':
    main()
