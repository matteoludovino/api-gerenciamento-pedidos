const { Sequelize } = require('sequelize');
const config = require('../config/database');
const logger = require('../utils/logger');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// ── Sequelize instance ────────────────────────────────────────────────────────
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig,
);

// ── Import models ─────────────────────────────────────────────────────────────
const Client    = require('./Client')(sequelize);
const Product   = require('./Product')(sequelize);
const Order     = require('./Order')(sequelize);
const OrderItem = require('./OrderItem')(sequelize);

// ── Associations ──────────────────────────────────────────────────────────────
// Client 1:N Order
Client.hasMany(Order, { foreignKey: 'clientId', as: 'orders' });
Order.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });

// Order 1:N OrderItem
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

// Product 1:N OrderItem
Product.hasMany(OrderItem, { foreignKey: 'productId', as: 'orderItems' });
OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

// ── Connection test ───────────────────────────────────────────────────────────
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established successfully.');
  } catch (error) {
    logger.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

module.exports = {
  sequelize,
  connectDB,
  Client,
  Product,
  Order,
  OrderItem,
};
