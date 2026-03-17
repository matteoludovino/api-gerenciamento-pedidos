const { Router } = require('express');
const ClientController = require('../controllers/clientController');
const { clientCreate, clientUpdate } = require('../middlewares/validation');

const router = Router();

router.post('/',     clientCreate,  ClientController.create);
router.get('/',                     ClientController.findAll);
router.get('/:id',                  ClientController.findOne);
router.put('/:id',  clientUpdate,   ClientController.update);
router.delete('/:id',               ClientController.remove);

module.exports = router;
