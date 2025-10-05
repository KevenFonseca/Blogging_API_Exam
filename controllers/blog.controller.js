const blogModel = require('../models/blog.model')
const readingTime = require('../utils/readingTime')

// Create blog (logged in)
async function create(req, res) {
    try {
        const {title, description, tags = [], body} = req.body
        if(!title || !body) return  res.status(400).send({message: 'Title and body are required'})

        const rt = readingTime(body)

        const blog = await blogModel.create({title, description, author: req.user.id, reading_time: rt,  tags, body})
        
        res.status(201).send({data: blog})
    } catch (err) {
        console.log(err)
        res.status(500).send({message: err.message})
    }
}

// Public: list published blogs
async function listPublishedBlogs(req, res) {
    try {
        const page = parseInt(req.query.page) || 1
        const perPage = parseInt(req.query.per_page) || 20

        const filter = {state: 'published'}

        if (req.query.q) {
            const regex = new RegExp(req.query.q, 'i')
            filter.$or = [{title: regex}, {description: regex}]
        }

        if (req.query.tags) filter.tags = {$all: req.query.tags.split(',')}

        const total = await blogModel.countDocuments(filter)
        const blogs = await blogModel.find(filter)
            .populate('author', 'firstName lastName email')
            .skip((page - 1) * perPage)
            .limit(perPage)
        
        res.status(200).send({total, page, perPage, data: blogs})
    } catch (err) {
        console.log(err)
        res.status(500).send({error: err.message})
    }
}

// Public: get single published blog + increment read_count
async function getPublished(req, res) {
    try {
        const blog = await blogModel.findOne({_id: req.params.id, state: 'published'})
        if (!blog) return res.status(404).send({error: 'Not found'})

        blog.read_count = (blog.read_count || 0) + 1

        await blog.save()

        res.status(200).send({data: blog})
    } catch (err) {
        console.log(err)
        res.status(500).send({err: err.message})
    }
}

// Owner-only: list all own blogs
async function myBlogs(req, res) {
    try {
        const page = parseInt(req.query.page || 1)
        const perPage = parseInt(req.query.per_page || 20)
        const state = req.query.state

        const filter = {author: req.user._id}
        if (state) filter.state = state

        const total = await blogModel.countDocuments(filter)
        const blogs = (await blogModel.find(filter))
            .sort({'-createdAt': -1})
            .skip((page - 1) * perPage)
            .limit(perPage)

        res.status(200).send({total, page, perPage, data: blogs})
    } catch (err) {
        console.log(err)
        res.status(500).send({error: err.message})
    }
}

// Owner-only: update blogs
async function update(req, res) {
    try {
        const blog = await blogModel.findById(req.params.id)
        if (!blog) return res.status(404).send({error: 'Not found'})

        if (String(blog.author) !== String(req.user._id)) return res.status(403).send({error: 'Forbidden'})
    
        const {title, description, tags, body, state} = req.body

        if (title) blog.title = title
        if (description !== undefined) blog.description = description
        if (tags) blog.tags = tags
        if (body) {
            blog.body = body
            blog.reading_time = readingTime(body)
        }
        if (state) blog.state = state

        await blog.save()

        res.status(200).send({data: blog})
    } catch (err) {
        console.log(err)
        res.status(500).send({error: err.message})
    }
}

// Onwer-only: publish blog
async function publish(req, res) {
    try {
        const blog = await blogModel.findById(req.params.id)
        if (!blog) return res.status(404).send({error: 'Not found'})

        if (String(blog.author) !== String(req.user._id)) return res.status(403).send({error: 'Forbidden'})

        blog.state = 'published'

        await blog.save()

        res.status(200).send({data: blog})
    } catch (err) {
        console.log(err)
        res.status(500).send({error: err.message})
    }
}

// Owner-only: delete blog
async function remove(req, res) {
    try {
        const blog = await blogModel.findById(req.params.id)
        if (!blog) return res.status(404).send({error: 'Not found'})

        if (String(blog.author) !== String(req.user._id)) return res.status(403).send({error: 'Forbidden'})
    
        await blog.deleteOne()

        res.status(200).send({message: 'Blog deleted successfully'})
    } catch (err) {
        console.log(err)
        res.status(500).send({error: err.message})
    }
}

module.exports = {
    create,
    listPublishedBlogs,
    getPublished,
    myBlogs,
    update,
    publish,
    remove
}