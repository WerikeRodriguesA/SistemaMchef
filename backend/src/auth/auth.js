import express from 'express'
import passport from 'passport'
import localStrategy from 'passport-local'
import crypto from 'crypto'
import mongo from '../database/mongo.js'
import jwt from 'jsonwebtoken'
import { ObjectId } from 'mongodb'

const collectionName = 'users'

passport.use(new localStrategy({ usernameField: 'email' }, async (email, password, callback) => {
    const user = await mongo.db
        .collection(collectionName)
        .findOne({ email: email })

    if (!user) {
        return callback(null, false)
    }

    const saltBufeer = user.salt.saltBufeer

    crypto.pbkdf2(password, saltBufeer, 310000, 16, 'sha256', (err, hashedPassword) => {
        if (err) {
            return callback(null, false)

        }

        const userPasswordBufeer = Buffer.from(user.password.buffer)

        if (!crypto.timingSafeEqual(userPasswordBufeer, hashedPassword)) {
            return callback(err, false)

        }

        const { password, salt, ...rest } = user

        return callback(null, rest)

    })

}))

const authRouter = express.Router()

authRouter.post('/signup', async (req, res) => {
    const checkUser = await mongo.db
        .collection(collectionName)
        .findOne({ email: req.body.email })

    if (checkUser) {
        return res.status(500).send({
            sucess: false,
            statusCode: 500,
            body: {
                text: 'Úsuario não existe'
            }
        })
    }

    const salt = crypto.randomBytes(16)
    crypto.pbkdf2(req.body.password, salt, 310000, 16, 'sha256', async (err, hashedPassword) => {
        if (err) {
            return res.status.apply(500).send({
                sucess: false,
                statusCode: 500,
                body: {
                    text: 'Erro na senha crypografada',
                    err: err

                }
            })
        }
        const result = await mongo.db
            .collection(collectionName)
            .insertOne({
                email: req.body.email,
                password: hashedPassword,
                salt
            })

        if (result.insertID) {
            const user = await mongo.db
                .collection(collectionName)
                .findOne({ _id: new ObjectId(result.insertID) })

            const token = jwt.sign(user, 'Escondidinho')

            return res.send({
                sucess: true,
                statusCode: 200,
                body: {
                    text: 'Úsuario registrado corretamente',
                    token,
                    user,
                    logged: true
                }
            })
        }
    })
})


export default authRouter