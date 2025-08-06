'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Adopciones', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      mascotaId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Mascotas',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      usuarioId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Usuarios',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      fechaSolicitud: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      fechaAprobacion: {
        type: Sequelize.DATE,
        allowNull: true
      },
      estado: {
        type: Sequelize.ENUM('pendiente', 'aprobada', 'rechazada', 'cancelada'),
        defaultValue: 'pendiente',
        allowNull: false
      },
      comentarios: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    // Índice compuesto para evitar duplicados
    await queryInterface.addIndex('Adopciones', {
      fields: ['mascotaId', 'usuarioId'],
      unique: true,
      name: 'idx_adopcion_unica'
    });

    // Índices para mejorar consultas por estado
    await queryInterface.addIndex('Adopciones', {
      fields: ['estado'],
      name: 'idx_adopciones_estado'
    });

    // Índice para búsquedas por usuario
    await queryInterface.addIndex('Adopciones', {
      fields: ['usuarioId'],
      name: 'idx_adopciones_usuario'
    });

    // Índice para búsquedas por mascota
    await queryInterface.addIndex('Adopciones', {
      fields: ['mascotaId'],
      name: 'idx_adopciones_mascota'
    });
  },

  down: async (queryInterface) => {
    // Eliminar índices primero
    await queryInterface.removeIndex('Adopciones', 'idx_adopcion_unica');
    await queryInterface.removeIndex('Adopciones', 'idx_adopciones_estado');
    await queryInterface.removeIndex('Adopciones', 'idx_adopciones_usuario');
    await queryInterface.removeIndex('Adopciones', 'idx_adopciones_mascota');
    
    // Luego eliminar la tabla
    await queryInterface.dropTable('Adopciones');
  }
};