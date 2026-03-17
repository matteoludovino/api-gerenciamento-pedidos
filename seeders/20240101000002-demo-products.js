'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert('products', [
      {
        name: 'X-Burguer Clássico',
        description: 'Pão brioche, blend 180g, queijo cheddar, alface e tomate.',
        price: 28.90,
        stock: 50,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Fritas Crocantes (P)',
        description: 'Porção pequena de batatas fritas crocantes com sal.',
        price: 12.00,
        stock: 100,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Refrigerante Lata',
        description: 'Coca-Cola, Pepsi ou Guaraná — 350 ml.',
        price: 7.50,
        stock: 200,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Salada Caesar',
        description: 'Alface romana, croutons, parmesão e molho caesar.',
        price: 22.00,
        stock: 30,
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Suco Natural (500ml)',
        description: 'Laranja, limão ou maracujá — prensado na hora.',
        price: 11.00,
        stock: 80,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('products', null, {});
  },
};
