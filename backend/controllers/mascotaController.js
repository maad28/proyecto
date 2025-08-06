const db = require('../models');
const { Op } = require('sequelize');
const multer = require('multer');
const { Mascota } = require('../models');

const upload = multer({ dest: 'uploads/' });
const normalizar = (valor) => {
  return remove(String(valor).toLowerCase().trim());
};

const removeAccents = (str) =>
  str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

const registrarMascota = async (req, res) => {
  try {
    // Verificar que solo fundaciones pueden registrar mascotas
    if (req.usuario.role !== 'fundación') {
      return res.status(403).json({ 
        error: 'Solo las fundaciones pueden registrar mascotas' 
      });
    }

   const nuevaMascota = await db.Mascota.create({
    nombre: removeAccents(req.body.nombre),
    especie: removeAccents(req.body.especie),
    size: removeAccents(req.body.size),
    edad: parseInt(req.body.edad),
    raza: req.body.raza ? removeAccents(req.body.raza) : null,
    esterilizacion: removeAccents(req.body.esterilizacion),
    temperamento: removeAccents(req.body.temperamento),
    atencionMedica: removeAccents(req.body.atencionMedica),
    condicionMedica: req.body.condicionMedica ? removeAccents(req.body.condicionMedica) : null,
    estado: 'disponible',
    usuarioId: req.usuario.id,
    estiloVida: removeAccents(req.body.estiloVida),
    tieneVacunas: req.body.tieneVacunas === 'yes',
    nivelRecursos: removeAccents(req.body.nivelRecursos),
    // Si se sube una foto, se guarda la ruta
    foto: req.file ? `/uploads/${req.file.filename}` : null
  });

    res.status(201).json(nuevaMascota);
  } catch (error) {
      console.log('Error en registrarMascota - Detalles completos:', error);
      console.log('Mensaje de error:', error.message);

    res.status(500).json({ 
      error: 'Error al registrar la mascota',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const subirFotoMascota = async (req, res) => {
  try {
    const mascota = await db.Mascota.findByPk(req.params.mascotaId);
    if (!mascota) return res.status(404).json({ error: 'Mascota no encontrada' });

    if (req.file) {
      mascota.foto = `/uploads/${req.file.filename}`;
      await mascota.save();
    }
    res.json(mascota);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const obtenerMascotas = async (req, res) => {
  try {
    const mascotas = await db.Mascota.findAll({
      include: [
        { 
          model: db.Usuario, 
          as: 'fundación',
          attributes: ['id', 'nombre', 'email', 'telefono']
        },
        
      ],
      attributes: { exclude: ['usuarioId'] }
    });
    res.json(mascotas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const obtenerMascotasPorFundacion = async (req, res) => {
  try {
    const mascotas = await db.Mascota.findAll({
      where: { usuarioId: req.usuario.id },
      include: [
        {
          model: db.Adopcion,
          as: 'adopciones',
          include: [{
            model: db.Usuario,
            as: 'adoptante',
            attributes: ['id', 'nombre', 'email']
          }
        ]
        },
        {
          model: db.Vacuna,
          as: 'vacunas' // <- asegúrate de que este alias coincida con tu modelo
        }
      ]
    });
    res.json(mascotas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const actualizarMascota = async (req, res) => {
  console.log('📦 req.body:', req.body);
  console.log('📦 edad:', req.body.edad);
  console.log('📦 typeof edad:', typeof req.body.edad);
  const { id } = req.params;

  try {
    // 1. Buscar la mascota
    const mascota = await Mascota.findByPk(id);
    if (!mascota) {
      return res.status(404).json({ 
        success: false,
        error: 'Mascota no encontrada' 
      });
    }

    // 2. Extraer y validar campos
    const {
      nombre,
      especie,
      raza,
      edad,
      size,
      temperamento,
      esterilizacion,
      atencionMedica,
      condicionMedica,
      estado,
      tieneVacunas,
      estiloVida,
      nivelRecursos // Asignar valor por defecto si no se proporciona
  
    } = req.body;

    // Validación mejorada
    if (!nombre?.trim() || !especie?.trim()) {
      return res.status(400).json({ 
        success: false,
        error: 'Nombre y especie son campos requeridos' 
      });
    }

    const edadNumerica = Number(edad);
      if (isNaN(edadNumerica) || edadNumerica < 0) {
        return res.status(400).json({
          success: false,
          error: 'La edad debe ser un número válido'
        });
      }

    // 3. Manejo de la foto
    const nuevaFoto = req.file ? `/uploads/${req.file.filename}` : mascota.foto;

    // 4. Actualizar campos con sanitización
    const updates = {
      nombre: removeAccents(nombre.trim()),
      especie: removeAccents(especie.trim()),
      raza: raza ? removeAccents(raza.trim()) : null,
      edad: edadNumerica,
      size: removeAccents(size),
      temperamento: removeAccents(temperamento),
      esterilizacion: removeAccents(esterilizacion),
      atencionMedica: removeAccents(atencionMedica),
      condicionMedica: condicionMedica ? removeAccents(condicionMedica.trim()) : null,
      estado: removeAccents(estado),
      foto: nuevaFoto,
      tieneVacunas: removeAccents(tieneVacunas),
      estiloVida: removeAccents(estiloVida),
      nivelRecursos: removeAccents(nivelRecursos ), // Asignar valor por defecto si no se proporciona
      
    };

    // 5. Aplicar actualizaciones
    await mascota.update(updates);

    // 6. Respuesta exitosa
    res.json({ 
      success: true,
      message: 'Mascota actualizada correctamente', 
      data: mascota 
    });

  } catch (error) {
    console.error('Error al actualizar mascota:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error interno al actualizar la mascota',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const obtenerMascotaPorId = async (req, res) => {
  const { id } = req.params;
  try {
    const mascota = await db.Mascota.findByPk(id, {
      include: [{
        model: db.Usuario,
        as: 'fundación',
        attributes: ['id', 'nombre', 'email', 'telefono', 'direccion', 'foto']
      },
      {
          model: db.Vacuna,
          as: 'vacunas' // <- asegúrate de que este alias coincida con tu modelo
        }
    ]
    });
    
    if (!mascota) {
      return res.status(404).json({ mensaje: 'Mascota no encontrada' });
    }
    
    res.json(mascota);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener la mascota' });
  }
};

const obtenerRazas = async (req, res) => {
  try {
    const razas = await db.Mascota.findAll({
      attributes: ['raza'],
      group: ['raza'],
      where: {
        raza: {
          [Op.not]: null
        }
      },
      raw: true
    });
    
    const listaRazas = razas.map(item => item.raza).filter(Boolean);
    res.status(200).json(listaRazas);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener las razas' });
  }
};

module.exports = {
  registrarMascota,
  subirFotoMascota,
  obtenerMascotas,
  obtenerMascotasPorFundacion,
  obtenerRazas,
  obtenerMascotaPorId,
  actualizarMascota
};