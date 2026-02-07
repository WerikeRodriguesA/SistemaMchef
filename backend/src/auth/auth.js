import express from 'express'
import passport from 'passport'
import { Strategy as LocalStrategy } from 'passport-local'
import crypto from 'crypto'
import mongo from '../database/mongo.js'
import jwt from 'jsonwebtoken'
import { ObjectId } from 'mongodb'

const collectionName = 'users'

passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, callback) => {
    try {
        const user = await mongo.db.collection(collectionName).findOne({ email })
        if (!user) return callback(null, false)

        
        const saltBuffer = user.salt?.buffer ? Buffer.from(user.salt.buffer) : Buffer.from(user.salt)
        const storedPasswordBuffer = user.password?.buffer ? Buffer.from(user.password.buffer) : Buffer.from(user.password)

        const hashedPassword = crypto.pbkdf2Sync(password, saltBuffer, 310000, 16, 'sha256')

        if (hashedPassword.length !== storedPasswordBuffer.length || !crypto.timingSafeEqual(storedPasswordBuffer, hashedPassword)) {
            return callback(null, false)
        }

        const { password: _, salt: __, ...publicUser } = user
        return callback(null, publicUser)
    } catch (err) {
        return callback(err)
    }
}))

const authRouter = express.Router()

authRouter.post('/signup', async (req, res) => {
    try {
        const checkUser = await mongo.db.collection(collectionName).findOne({ email: req.body.email })
        if (checkUser) {
            return res.status(400).send({ success: false, statusCode: 400, body: { text: 'Usuário já existe' } })
        }

        const salt = crypto.randomBytes(16)
        const hashedPassword = crypto.pbkdf2Sync(req.body.password, salt, 310000, 16, 'sha256')

        const result = await mongo.db.collection(collectionName).insertOne({
            email: req.body.email,
            password: hashedPassword,
            salt
        })

        const user = await mongo.db.collection(collectionName).findOne({ _id: new ObjectId(result.insertedId) })
        const token = jwt.sign({ id: user._id, email: user.email }, 'Escondidinho')

        return res.status(201).send({
            success: true,
            statusCode: 201,
            body: { text: 'Usuário registrado corretamente', token, user, logged: true }
        })
    } catch (err) {
        return res.status(500).send({ success: false, statusCode: 500, body: { text: 'Erro no cadastro', err } })
    }
})

authRouter.post('/login', (req, res, next) => {
    passport.authenticate('local', { session: false }, (error, user) => {
        if (error) return res.status(500).send({ success: false, statusCode: 500, body: { text: 'Erro na autenticação', error } })
        if (!user) return res.status(400).send({ success: false, statusCode: 400, body: { text: 'Usuário não encontrado' } })

        const token = jwt.sign({ id: user._id, email: user.email }, 'Escondidinho')
        return res.status(200).send({ success: true, statusCode: 200, body: { text: 'Usuário logado corretamente', user, token } })
    })(req, res, next)
})

export default authRouter