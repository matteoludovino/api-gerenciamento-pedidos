const OrderService = require('../services/orderService');

const success = (res, data, statusCode = 200) =>
  res.status(statusCode).json({ status: 'success', data });

/**
 * OrderController — delegates all business logic to OrderService.
 * Each method handles only request/response concerns.
 */
const OrderController = {
  /** POST /orders */
  async create(req, res, next) {
    try {
      const { clientId, items } = req.body;
      const order = await OrderService.createOrder(clientId, items);
      return success(res, order, 201);
    } catch (err) {
      return next(err);
    }
  },

  /** GET /orders */
  async findAll(req, res, next) {
    try {
      const orders = await OrderService.listOrders();
      return success(res, orders);
    } catch (err) {
      return next(err);
    }
  },

  /** GET /orders/:id */
  async findOne(req, res, next) {
    try {
      const order = await OrderService.findOrderById(req.params.id);
      return success(res, order);
    } catch (err) {
      return next(err);
    }
  },

  /** PATCH /orders/:id/status */
  async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const order = await OrderService.updateStatus(id, status);
      return success(res, order);
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = OrderController;
