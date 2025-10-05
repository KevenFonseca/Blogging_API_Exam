const authRouter = require('express').Router()
const authController = require('../controllers/auth.controller')

authRouter.post('/signup', authController.signup)

authRouter.post('/signin', authController.signin)

module.exports = authRouter