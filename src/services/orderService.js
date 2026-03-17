const { sequelize, Order, OrderItem, Product, Client } = require('../models');
const { createError } = require('../middlewares/errorHandler');
const logger = require('../utils/logger');

/**
 * OrderService — encapsulates all order business logic.
 * Controllers stay thin; complex rules live here.
 */
const OrderService = {
  /**
   * Creates a new order with multiple items inside a single DB transaction.
   *
   * Steps:
   * 1. Verify the client exists.
   * 2. Fetch all products in one query (avoid N+1).
   * 3. Validate stock availability for each item.
   * 4. Snapshot prices, compute subtotals, compute order total.
   * 5. Persist Order + OrderItems atomically.
   * 6. Decrement stock for each product.
   *
   * @param {number} clientId
   * @param {{ productId: number, quantity: number }[]} items
   * @returns {Promise<Order>}
   */
  async createOrder(clientId, items) {
    // 1. Verify client
    const client = await Client.findByPk(clientId);
    if (!client) {
      throw createError(404, 'NOT_FOUND', `Client with id ${clientId} not found.`);
    }

    // 2. Fetch all products in a single IN query
    const productIds = [...new Set(items.map((i) => i.productId))];
    const products = await Product.findAll({ where: { id: productIds } });

    // Build a lookup map: { [productId]: Product }
    const productMap = Object.fromEntries(products.map((p) => [p.id, p]));

    // 3. Validate each line item
    for (const item of items) {
      const product = productMap[item.productId];
      if (!product) {
        throw createError(404, 'NOT_FOUND', `Product with id ${item.productId} not found.`);
      }
      if (!product.hasStock(item.quantity)) {
        throw createError(
          409,
          'INSUFFICIENT_STOCK',
          `Insufficient stock for "${product.name}". Available: ${product.stock}, requested: ${item.quantity}.`,
        );
      }
    }

    // 4. Compute totals
    const lineItems = items.map((item) => {
      const product = productMap[item.productId];
      const priceSnapshot = parseFloat(product.price);
      const subtotal = parseFloat((priceSnapshot * item.quantity).toFixed(2));
      return { productId: item.productId, quantity: item.quantity, priceSnapshot, subtotal };
    });

    const total = parseFloat(
      lineItems.reduce((sum, li) => sum + li.subtotal, 0).toFixed(2),
    );

    // 5 & 6. Atomic DB transaction
    const order = await sequelize.transaction(async (t) => {
      const newOrder = await Order.create(
        { clientId, status: Order.STATUS.PENDING, total },
        { transaction: t },
      );

      const orderItems = lineItems.map((li) => ({ ...li, orderId: newOrder.id }));
      await OrderItem.bulkCreate(orderItems, { transaction: t });

      // Decrement stock for each product
      for (const li of lineItems) {
        await Product.decrement('stock', {
          by: li.quantity,
          where: { id: li.productId },
          transaction: t,
        });
      }

      return newOrder;
    });

    logger.info(`Order #${order.id} created for client #${clientId}. Total: R$ ${total}`);

    // Return the full order with associations
    return OrderService.findOrderById(order.id);
  },

  /**
   * Transitions an order to the next valid status.
   * Enforces the state machine: PENDING → PREPARING → READY → DELIVERED.
   *
   * @param {number} orderId
   * @param {string} newStatus
   * @returns {Promise<Order>}
   */
  async updateStatus(orderId, newStatus) {
    const order = await Order.findByPk(orderId);
    if (!order) {
      throw createError(404, 'NOT_FOUND', `Order with id ${orderId} not found.`);
    }

    if (!order.canTransitionTo(newStatus)) {
      throw createError(
        422,
        'INVALID_STATUS_TRANSITION',
        `Cannot transition from "${order.status}" to "${newStatus}". ` +
        `Allowed next status: "${order.nextStatus || 'none (terminal state)'}".`,
      );
    }

    await order.update({ status: newStatus });
    logger.info(`Order #${orderId} transitioned: ${order.status} → ${newStatus}`);

    return order;
  },

  /**
   * Finds a single order with all its associations eager-loaded.
   * Uses a single SQL JOIN — avoids N+1 queries.
   *
   * @param {number} orderId
   * @returns {Promise<Order>}
   */
  async findOrderById(orderId) {
    const order = await Order.findByPk(orderId, {
      include: [
        { model: Client, as: 'client', attributes: ['id', 'name', 'email', 'phone'] },
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'name', 'description'],
            },
          ],
        },
      ],
    });

    if (!order) {
      throw createError(404, 'NOT_FOUND', `Order with id ${orderId} not found.`);
    }

    return order;
  },

  /**
   * Lists all orders with client info, sorted by newest first.
   *
   * @returns {Promise<Order[]>}
   */
  async listOrders() {
    return Order.findAll({
      include: [
        { model: Client, as: 'client', attributes: ['id', 'name', 'email'] },
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Product, as: 'product', attributes: ['id', 'name'] }],
        },
      ],
      order: [['createdAt', 'DESC']],
    });
  },
};

module.exports = OrderService;
