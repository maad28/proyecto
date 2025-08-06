const { Model } = require('sequelize');


module.exports = (sequelize, DataTypes) => {
  class AdoptanteForm extends Model {
    static associate(models) {
      this.belongsTo(models.Mascota, {
        foreignKey: 'mascotaId',
        as: 'mascota'
      });

      this.belongsTo(models.Usuario, {
        foreignKey: 'usuarioId',
        as: 'usuario'
      });
    }
  }

  AdoptanteForm.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    usuarioId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'usuarios',
        key: 'id'
      }
    },
    mascotaId: {
      type: DataTypes.INTEGER,
      allowNull: true,  // Cambiado de false a true
      references: {
        model: 'mascotas',
        key: 'id'
      }
    },
    especie: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    alergias: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    size: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    edad: {
      type: DataTypes.INTEGER,
      allowNull: false,
       comment: 'Edad en meses'
    },
    raza: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    estiloVida: {
      type: DataTypes.STRING,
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
      type: DataTypes.STRING(255),
      allowNull: false
    },
    experiencia: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    alquilerResidencia: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    esterilizacion: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    temperamento: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
     kids: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    atencionMedica: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'AdoptanteForm',
    tableName: 'adoptante_forms',
    timestamps: true,
    paranoid: false,
    underscored: false,
    charset: 'utf8mb4',
    collate: 'utf8mb4_general_ci'
  });

  return AdoptanteForm;
};
