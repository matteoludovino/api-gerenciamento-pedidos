const { DataTypes, Model } = require('sequelize');

/**
 * OrderItem model — a line item inside an Order.
 *
 * `priceSnapshot` stores the product price at the moment of purchase
 * so historical totals remain accurate even if the product price changes later.
 */
module.exports = (sequelize) => {
  class OrderItem extends Model {}

  OrderItem.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      orderId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'orders', key: 'id' },
      },
      productId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'products', key: 'id' },
      },
      quantity: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        validate: {
          isInt: { msg: 'Quantity must be an integer.' },
          min: { args: [1], msg: 'Quantity must be at least 1.' },
        },
      },
      priceSnapshot: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        comment: 'Product unit price at the time the order was placed.',
        validate: {
          min: { args: [0.01], msg: 'Price snapshot must be greater than zero.' },
        },
      },
      subtotal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        comment: 'quantity × priceSnapshot — computed and stored at creation.',
        validate: {
          min: { args: [0.01], msg: 'Subtotal must be greater than zero.' },
        },
      },
    },
    {
      sequelize,
      modelName: 'OrderItem',
      tableName: 'order_items',
      timestamps: false, // line items don't need their own timestamps
      underscored: true,
      indexes: [
        { fields: ['order_id'] },
        { fields: ['product_id'] },
      ],
    },
  );

  return OrderItem;
};
