# mapeos.py
map_especie = {'dog': 0, 'cat': 1}
map_size = {'small': 0, 'medium': 1, 'large': 2}
map_si_no = {'yes': 1, 'no': 0}
map_temperamento = {
    'aggressive': 0, 'funny': 1, 'sociable': 2,
    'shy': 3, 'independent': 4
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
map_nivel_energia = {'bajo': 0, 'moderado': 1, 'alto': 2, 'muy_alto': 3}
map_estilo_vida = {'sedentario': 0, 'equilibrado': 1, 'activo': 2, 'muy_activo': 3}
map_nivel_recursos = {'bajo': 0, 'medio': 1, 'alto': 2}
map_tiempo_dedicacion = {'bajo': 0, 'medio': 1, 'alto': 2}

def cod(val, mapa, default=0):
    if val is None:
        return default
    return mapa.get(str(val).strip().lower(), default)
