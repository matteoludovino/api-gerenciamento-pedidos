const { DataTypes, Model } = require('sequelize');

/**
 * Product model — represents a menu item available for ordering.
 */
module.exports = (sequelize) => {
  class Product extends Model {
    /**
     * Returns true if the product has enough stock for a given quantity.
     * @param {number} qty
     */
    hasStock(qty) {
      return this.stock >= qty;
    }
  }

  Product.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(120),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Product name cannot be empty.' },
          len: { args: [2, 120], msg: 'Name must be between 2 and 120 characters.' },
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          isDecimal: { msg: 'Price must be a valid decimal number.' },
          min: { args: [0.01], msg: 'Price must be greater than zero.' },
        },
      },
      stock: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
        validate: {
          isInt: { msg: 'Stock must be an integer.' },
          min: { args: [0], msg: 'Stock cannot be negative.' },
        },
      },
    },
    {
      sequelize,
      modelName: 'Product',
      tableName: 'products',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['name'] },
        { fields: ['price'] },
      ],
    },
  );

  return Product;
};
