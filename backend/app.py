from flask import Flask, request, jsonify
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime
from mlModels.compatibilidadModel import Mascota
from mlModels.adoptanteFormModel import AdoptanteForm

app = Flask(__name__)

DATABASE_URI = 'mysql+pymysql://root:@localhost/adopcion_mascotas'
engine = create_engine(DATABASE_URI)
Session = sessionmaker(bind=engine)
session = Session()

@app.route('/adoptante/formulario-adopcion', methods=['POST'])
def formulario_adopcion():
    try:
        data = request.get_json()

        # Guardar formulario del adoptante
        nuevo_formulario = AdoptanteForm(
            especie=data['especie'],
            size=data['size'],
            edad=int(data['edad']),
            raza=data['raza'],
            temperamento=data['temperamento'],
            atencionMedica=data['atencionMedica'],
            usuarioId=data['usuarioId'],
            createdAt=datetime.now(),
            updatedAt=datetime.now()
        )
        session.add(nuevo_formulario)
        session.commit()

        # Obtener mascotas y calcular compatibilidad
        mascotas = session.query(Mascota).all()
        recomendaciones = []

        for mascota in mascotas:
            coincidencias = 0

            if mascota.especie == data['especie']:
                coincidencias += 1
            if mascota.size == data['size']:
                coincidencias += 1
            if mascota.edad == int(data['edad']):
                coincidencias += 1
            if mascota.raza == data['raza']:
                coincidencias += 1
            if mascota.temperamento == data['temperamento']:
                coincidencias += 1
            if mascota.atencionMedica == data['atencionMedica']:
                coincidencias += 1

            if coincidencias == 6:
                compatibilidad = 'total'
            elif coincidencias >= 3:
                compatibilidad = 'alta'
            elif coincidencias >= 1:
                compatibilidad = 'media'
            else:
                continue  # descartar

            recomendaciones.append({
                'id': mascota.id,
                'nombre': getattr(mascota, 'nombre', 'Mascota'),
                'especie': mascota.especie,
                'size': mascota.size,
                'edad': mascota.edad,
                'raza': mascota.raza,
                'temperamento': mascota.temperamento,
                'atencionMedica': mascota.atencionMedica,
                'compatibilidad': compatibilidad,
                'coincidencias': coincidencias
            })

        # Ordenar por coincidencias
        recomendaciones.sort(key=lambda x: x['coincidencias'], reverse=True)

        return jsonify({
            'recomendaciones': recomendaciones[:10]
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500
