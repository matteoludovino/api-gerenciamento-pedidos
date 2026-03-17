'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // Order 1: client 1, PREPARING, 2× X-Burguer + 2× Refrigerante
    const [orderRows] = await queryInterface.sequelize.query(
      `INSERT INTO orders (client_id, status, total, created_at, updated_at)
       VALUES (1, 'PREPARING', 72.80, ?, ?)`,
      { replacements: [now, now] },
    );
    const order1Id = orderRows; // last insert id

    await queryInterface.bulkInsert('order_items', [
      {
        order_id: order1Id,
        product_id: 1, // X-Burguer
        quantity: 2,
        price_snapshot: 28.90,
        subtotal: 57.80,
      },
      {
        order_id: order1Id,
        product_id: 3, // Refrigerante
        quantity: 2,
        price_snapshot: 7.50,
        subtotal: 15.00,
      },
    ]);

    // Order 2: client 2, PENDING, 1× Salada + 1× Suco
    const [order2Rows] = await queryInterface.sequelize.query(
      `INSERT INTO orders (client_id, status, total, created_at, updated_at)
       VALUES (2, 'PENDING', 33.00, ?, ?)`,
      { replacements: [now, now] },
    );
    const order2Id = order2Rows;

    await queryInterface.bulkInsert('order_items', [
      {
        order_id: order2Id,
        product_id: 4, // Salada Caesar
        quantity: 1,
        price_snapshot: 22.00,
        subtotal: 22.00,
      },
      {
        order_id: order2Id,
        product_id: 5, // Suco Natural
        quantity: 1,
        price_snapshot: 11.00,
        subtotal: 11.00,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('order_items', null, {});
    await queryInterface.bulkDelete('orders', null, {});
  },
};
