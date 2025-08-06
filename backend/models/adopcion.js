const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Adopcion extends Model {
    static associate(models) {
      // Relación con Mascota
      this.belongsTo(models.Mascota, {
        foreignKey: 'mascotaId',
        as: 'mascota',
        onDelete: 'CASCADE' // Opcional: eliminar adopciones si se elimina la mascota
      });
      
      // Relación con Usuario (adoptante)
      this.belongsTo(models.Usuario, {
        foreignKey: 'usuarioId',
        as: 'adoptante',
        onDelete: 'CASCADE' // Opcional: eliminar adopciones si se elimina el usuario
      });
    }
  }

  Adopcion.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    mascotaId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'mascotas',
        key: 'id'
      }
    },
    usuarioId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'usuarios',
        key: 'id'
      }
    },
    estado: {
      type: DataTypes.ENUM('pendiente', 'aprobada', 'rechazada'),
      defaultValue: 'pendiente',
      validate: {
        isIn: {
          args: [['pendiente', 'aprobada', 'rechazada']],
          msg: 'Estado no válido'
        }
      }
    },
    fechaAprobacion: {
      type: DataTypes.DATE,
      validate: {
        isDate: {
          msg: 'Fecha de aprobación no válida'
        }
      }
    },
    comentarios: {
      type: DataTypes.TEXT,
      validate: {
        len: {
          args: [0, 500],
          msg: 'Los comentarios no pueden exceder los 500 caracteres'
        }
      }
    }
  }, {
    sequelize,
    modelName: 'Adopcion',
    tableName: 'adopciones',
    timestamps: true,
    paranoid: false,
    underscored: false,
    charset: 'utf8mb4',
    collate: 'utf8mb4_general_ci',
    indexes: [
      {
        unique: true,
        fields: ['mascotaId', 'usuarioId'],
        where: {
          estado: 'pendiente'
        }
      }
    ]
  });

  return Adopcion;
};