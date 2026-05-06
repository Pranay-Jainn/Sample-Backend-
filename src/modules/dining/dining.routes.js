const { Router } = require('express');
const controller = require('./dining.controller');

const router = Router();

router.get('/', controller.getDining);
router.get('/:id', controller.getDiningById);

module.exports = router;
