'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('order_items', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      order_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'orders', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE', // Items are deleted with the parent order
      },
      product_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'products', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      quantity: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
      },
      price_snapshot: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        comment: 'Product unit price at the time the order was placed.',
      },
      subtotal: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        comment: 'quantity × price_snapshot',
      },
    });

    await queryInterface.addIndex('order_items', ['order_id'],   { name: 'order_items_order_id_idx' });
    await queryInterface.addIndex('order_items', ['product_id'], { name: 'order_items_product_id_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('order_items');
  },
};
