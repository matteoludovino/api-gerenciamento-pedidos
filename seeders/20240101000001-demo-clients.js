'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert('clients', [
      {
        name: 'Ana Souza',
        email: 'ana.souza@email.com',
        phone: '+55 11 91234-5678',
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Bruno Lima',
        email: 'bruno.lima@email.com',
        phone: '+55 21 98765-4321',
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Carla Mendes',
        email: 'carla.mendes@email.com',
        phone: null,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('clients', null, {});
  },
};
