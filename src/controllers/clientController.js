const { Client } = require('../models');
const { createError } = require('../middlewares/errorHandler');

/**
 * Standardised success response wrapper.
 */
const success = (res, data, statusCode = 200) =>
  res.status(statusCode).json({ status: 'success', data });

/**
 * ClientController — thin layer that delegates to the model.
 * Complex logic (if any) should live in a dedicated service.
 */
const ClientController = {
  /** POST /clients */
  async create(req, res, next) {
    try {
      const { name, email, phone } = req.body;
      const client = await Client.create({ name, email, phone });
      return success(res, client, 201);
    } catch (err) {
      return next(err);
    }
  },

  /** GET /clients */
  async findAll(req, res, next) {
    try {
      const clients = await Client.findAll({ order: [['name', 'ASC']] });
      return success(res, clients);
    } catch (err) {
      return next(err);
    }
  },

  /** GET /clients/:id */
  async findOne(req, res, next) {
    try {
      const client = await Client.findByPk(req.params.id, {
        // Optionally include recent orders — commented out to keep it lightweight
        // include: [{ model: Order, as: 'orders', limit: 5, order: [['createdAt', 'DESC']] }],
      });
      if (!client) throw createError(404, 'NOT_FOUND', 'Client not found.');
      return success(res, client);
    } catch (err) {
      return next(err);
    }
  },

  /** PUT /clients/:id */
  async update(req, res, next) {
    try {
      const client = await Client.findByPk(req.params.id);
      if (!client) throw createError(404, 'NOT_FOUND', 'Client not found.');

      const { name, email, phone } = req.body;
      // Only update fields that were sent in the request body
      await client.update({ name, email, phone });
      return success(res, client);
    } catch (err) {
      return next(err);
    }
  },

  /** DELETE /clients/:id */
  async remove(req, res, next) {
    try {
      const client = await Client.findByPk(req.params.id);
      if (!client) throw createError(404, 'NOT_FOUND', 'Client not found.');

      await client.destroy();
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = ClientController;
