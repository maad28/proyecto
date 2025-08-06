const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Vacuna extends Model {
    static associate(models) {
      this.belongsTo(models.Mascota, {
        foreignKey: 'mascotaId',
        as: 'mascota', // puedes usar un alias si lo necesitas
        onDelete: 'CASCADE'
      });
    }
  }

  Vacuna.init({
    mascotaId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    nombreVacuna: {
      type: DataTypes.STRING,
      allowNull: false
    },
    fechaAdministracion: {
      type: DataTypes.DATE,
      allowNull: false
    },
    siguienteDosis: DataTypes.DATE,
    observaciones: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Vacuna',
    tableName: 'vacunas',
    timestamps: true
  });

  return Vacuna;
};
