const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { proximityLimiter } = require('../middleware/rateLimit');
const { logEvent, getMyRecent } = require('../controllers/proximityController');

router.use(auth);
router.post('/', proximityLimiter, logEvent);
router.get('/recent', getMyRecent);

module.exports = router;