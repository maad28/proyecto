# adopcion_model_api.py
from flask import Flask, request, jsonify
import joblib  # o tensorflow, pickle, etc.

model = joblib.load('modelo_entrenado.pkl')  # Carga tu modelo

app = Flask(__name__)

@app.route('/predecir', methods=['POST'])
def predecir():
    data = request.get_json()
    features = data['features']
    prediction = model.predict([features])
    return jsonify({'resultado': prediction[0]})

if __name__ == '__main__':
    app.run(port=5001)
