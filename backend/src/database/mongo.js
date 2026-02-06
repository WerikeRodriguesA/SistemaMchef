import { MongoClient } from 'mongodb'

const mongo = {
    client: null,
    db: null,

    async connect({ mongoConnectionString, mongoDbName }) {
        const client = new MongoClient(mongoConnectionString)

        await client.connect()

        this.client = client
        this.db = client.db(mongoDbName)

        return this.db
    }
}

export default mongo
