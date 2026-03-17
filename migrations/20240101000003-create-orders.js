'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('orders', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      client_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'clients', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT', // Prevent accidental deletion of clients with orders
      },
      status: {
        type: Sequelize.ENUM('PENDING', 'PREPARING', 'READY', 'DELIVERED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      total: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('orders', ['client_id'],  { name: 'orders_client_id_idx' });
    await queryInterface.addIndex('orders', ['status'],     { name: 'orders_status_idx' });
    await queryInterface.addIndex('orders', ['created_at'], { name: 'orders_created_at_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('orders');
  },
};
