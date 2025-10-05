const blogRouter = require('express').Router()
const blogController = require('../controllers/blog.controller')
const authenticate = require('../middleware/auth.middleware')

// Public
blogRouter.get('/', blogController.listPublishedBlogs)
blogRouter.get('/:id', blogController.getPublished)

// Private (authenticated)
blogRouter.post('/', authenticate, blogController.create)
blogRouter.get('/user/myblogs', authenticate, blogController.myBlogs)
blogRouter.put('/:id', authenticate, blogController.update)
blogRouter.patch('/:id/publish', authenticate, blogController.publish)
blogRouter.delete('/:id', authenticate, blogController.remove)

module.exports = blogRouter