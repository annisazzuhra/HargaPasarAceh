const express = require('express');
const { register, login } = require('../controllers/authController');
const { wrap } = require('../utils/http');
const router = express.Router();

router.post('/register', wrap(register));
router.post('/login', wrap(login));

module.exports = router;