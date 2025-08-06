// migrations/XXXXXX-create-vacunas.js
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('vacunas', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      mascotaId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'mascotas',
          key: 'id',
        },
        allowNull: false,
      },
      nombreVacuna: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      fechaAdministracion: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      siguienteDosis: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      observaciones: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('vacunas');
  },
};
