'use strict';

/** @type {import('sequelize-cli').Migration} */
// migrations/20230601010101-create-adoptante-form.js
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('adoptante_forms', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      especie: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      tamaño: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      edad: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      raza: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      temperamento: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      atencionMedica: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      usuarioId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'usuarios',  // Relacionado con la tabla 'usuarios'
          key: 'id',
        },
        onDelete: 'CASCADE',  // Si se elimina un usuario, se eliminan las respuestas del formulario asociadas
      },
      createdAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('adoptante_forms');
  }
};
