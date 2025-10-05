const jwt = require('jsonwebtoken')
const userModel = require('../models/user.model')
require('dotenv').config()

function signToken(user) {
    return jwt.sign({id: user._id, email: user.email}, process.env.SECRET_KEY, {expiresIn: process.env.TOKEN_EXPIRES_IN})
}

async function signup(req, res){
    try {
        const {firstName, lastName, email, password} = req.body
        if (!firstName || !lastName || !email || !password) return res.status(400).send({error: 'All fields are required'})
        
        const exist = await userModel.findOne({email})
        if (exist) return res.status(409).send({error: 'Email already registered'})
        
        const user = await userModel.create({firstName, lastName, email, password})
  
        const token = signToken(user)

        res.status(201).send({token, user: {id: user._id, firstName, lastName, email}})
    } catch (err) {
        console.log(err)
        res.status(500).send({error: err.message})
    }
}

async function signin(req, res){
    try {
        const  {email, password} = req.body
        if (!email || !password) return res.status(400).send({error: 'Email and password are required'})
        
        const user = await userModel.findOne({email})
        if(!user) return res.status(401).send({error: 'Invalid credentials'})
    
        const passwordIsValid = await user.isPasswordValid(password)
        if(!passwordIsValid) return res.status(401).send({error: 'Invalid credentials'})
    
        const token = signToken(user)

        res.status(200).send({token, user: {id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email}}) 
    } catch (err) {
        console.log(err)
        res.status(500).send({error: err.message})
    }
}

module.exports = {
    signup, 
    signin
}