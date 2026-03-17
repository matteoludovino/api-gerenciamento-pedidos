const { Router } = require('express');
const ProductController = require('../controllers/productController');
const { productCreate, productUpdate } = require('../middlewares/validation');

const router = Router();

router.post('/',     productCreate,  ProductController.create);
router.get('/',                      ProductController.findAll);
router.get('/:id',                   ProductController.findOne);
router.put('/:id',  productUpdate,   ProductController.update);
router.delete('/:id',                ProductController.remove);

module.exports = router;
