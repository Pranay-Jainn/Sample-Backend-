const { Router } = require('express');
const controller = require('./events.controller');

const router = Router();

router.get('/', controller.getEvents);
router.get('/:id', controller.getEventById);

module.exports = router;
