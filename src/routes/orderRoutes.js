const { Router } = require('express');
const OrderController = require('../controllers/orderController');
const { orderCreate, orderStatusUpdate } = require('../middlewares/validation');

const router = Router();

router.post('/',                orderCreate,         OrderController.create);
router.get('/',                                      OrderController.findAll);
router.get('/:id',                                   OrderController.findOne);
router.patch('/:id/status',     orderStatusUpdate,   OrderController.updateStatus);

module.exports = router;
