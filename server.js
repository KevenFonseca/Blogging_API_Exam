const express = require('express')
const connectDB = require('./config/db.config')
const authRoute = require('./routes/auth.route')
const blogRoute = require('./routes/blog.route')
require('dotenv').config()

const server = express()
const PORT = process.env.PORT || 3000

// Connect to the Database
connectDB()

server.use(express.json())

server.use('/api/auth', authRoute)
server.use('/api/blogs', blogRoute)

server.use('/', (req, res) => {
    res.send('Welcone to Blogging API')
})

server.use((err, req, res, next) => {
    console.log(err)
    const errorStatus = err.status || 500
    res.status(errorStatus).send({message: err.message || 'Internal Server Error'})
})

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})