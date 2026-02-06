import express from 'express'
import cors from 'cors'
import mongo from './database/mongo.js'
import { config } from 'dotenv'
import authRouter from './auth/auth.js'
import passport from 'passport'



config()


async function main() {
    const hostname = 'localhost'
    const port = 3000
    const app = express()

    const mongoConnection = await mongo.connect({
        mongoConnectionString: process.env.MONGO_CS,
        mongoDbName: process.env.MONGO_DB_NAME
    })

    console.log('Mongo conectado com sucesso')

    app.use(express.json())
    app.use(cors())

    app.get('/', (req, res) => {
        res.send({
            success: true,
            statusCode: 200,
            body: 'Bem vindo ao SistemaMchef do Werike'
        })
    })

    app.use(passport.initialize())

    app.use('/auth', authRouter)

    app.listen(port, () => {
        console.log(`Server runnig on http://${hostname}:${port}`)
    })
}

main()