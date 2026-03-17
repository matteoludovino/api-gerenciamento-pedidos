const { Product } = require('../models');
const { createError } = require('../middlewares/errorHandler');

const success = (res, data, statusCode = 200) =>
  res.status(statusCode).json({ status: 'success', data });

const ProductController = {
  /** POST /products */
  async create(req, res, next) {
    try {
      const { name, description, price, stock } = req.body;
      const product = await Product.create({ name, description, price, stock });
      return success(res, product, 201);
    } catch (err) {
      return next(err);
    }
  },

  /** GET /products */
  async findAll(req, res, next) {
    try {
      const products = await Product.findAll({ order: [['name', 'ASC']] });
      return success(res, products);
    } catch (err) {
      return next(err);
    }
  },

  /** GET /products/:id */
  async findOne(req, res, next) {
    try {
      const product = await Product.findByPk(req.params.id);
      if (!product) throw createError(404, 'NOT_FOUND', 'Product not found.');
      return success(res, product);
    } catch (err) {
      return next(err);
    }
  },

  /** PUT /products/:id */
  async update(req, res, next) {
    try {
      const product = await Product.findByPk(req.params.id);
      if (!product) throw createError(404, 'NOT_FOUND', 'Product not found.');

      const { name, description, price, stock } = req.body;
      await product.update({ name, description, price, stock });
      return success(res, product);
    } catch (err) {
      return next(err);
    }
  },

  /** DELETE /products/:id */
  async remove(req, res, next) {
    try {
      const product = await Product.findByPk(req.params.id);
      if (!product) throw createError(404, 'NOT_FOUND', 'Product not found.');

      await product.destroy();
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = ProductController;
