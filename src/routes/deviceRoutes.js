const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const {
  registerDevice,
  getMyDevices,
  updateDevice,
  deleteDevice,
  stats
} = require('../controllers/deviceController');

router.use(auth);
router.post('/register', registerDevice);
router.get('/mine', getMyDevices);
router.patch('/:id', updateDevice);
router.delete('/:id', deleteDevice);
router.get('/stats', stats);

module.exports = router;