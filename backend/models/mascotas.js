const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Mascota extends Model {
    static associate(models) {
      // 1. Relación con Fundación (Usuario que registró la mascota)
      this.belongsTo(models.Usuario, {
        foreignKey: 'usuarioId',
        as: 'fundación', // Alias claro para la relación
        constraints: true,
        onDelete: 'SET NULL' // O 'CASCADE' según tu necesidad
      });
      
      // 2. Relación muchos-a-muchos con Adoptantes (Usuarios)
       // Relación con Adopciones (cambia belongsToMany por hasMany)
      this.hasMany(models.Adopcion, {
        foreignKey: 'mascotaId',
        as: 'adopciones' // Cambia el alias para mayor claridad
      });
      
      
      // 3. Relación con Vacunas
      this.hasMany(models.Vacuna, {
        foreignKey: 'mascotaId',
        as: 'vacunas',
        onDelete: 'CASCADE' // Eliminar vacunas si se elimina la mascota
      });
      
      
      // 4. Estado de adopción (puede ser virtual o campo real)
    }
  }

  Mascota.init({
    nombre: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'El nombre no puede estar vacío'
        }
      }
    },
    especie: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: {
          args: [['dog', 'cat', 'otro']],
          msg: 'Especie no válida'
        }
      }
    },
    esterilizacion: DataTypes.STRING,
    size: {
      type: DataTypes.STRING,
      validate: {
        isIn: {
          args: [['small', 'medium', 'large']],
          msg: 'Tamaño no válido'
        }
      }
    },
    
    edad: {
      type: DataTypes.INTEGER,
      validate: {
        min: {
          args: [0],
          msg: 'La edad no puede ser negativa'
        }
      }
    },
    raza: DataTypes.STRING,
    temperamento: {
      type: DataTypes.STRING,
      
    },
    atencionMedica: DataTypes.STRING,
    condicionMedica: DataTypes.STRING,
    estado: {
      type: DataTypes.ENUM('disponible', 'en_proceso', 'adoptado'),
      defaultValue: 'disponible'
    },

    foto: {
      type: DataTypes.STRING,
      
    },
    usuarioId: {
      type: DataTypes.INTEGER,
      references: {
        model: 'usuarios',
        key: 'id'
      }
    },
    estiloVida: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'moderado',
      validate: {
        isIn: [['bajo', 'moderado', 'alto', 'muy_alto']]
      }
    },
    tiempoDedicacion: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'medio',
      validate: {
        isIn: [['bajo', 'medio', 'alto']]
      }
    },
    nivelRecursos: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'medio',
      validate: {
        isIn: [['bajo', 'medio', 'alto']]
      }
},
    tieneVacunas: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
   
  }, {
    sequelize,
    modelName: 'Mascota',
    tableName: 'mascotas',
    timestamps: true,
    paranoid: false, // Considera true si quieres soft delete
    defaultScope: {
      attributes: {
        exclude: [] // Campos a excluir por defecto
      }
    },
    scopes: {
      conFundacion: {
        include: ['fundación']
      },
      conAdoptantes: {
        include: ['adoptantes']
      },
      conVacunas: {
        include: ['vacunas']
      }
    }
  });

  return Mascota;
};