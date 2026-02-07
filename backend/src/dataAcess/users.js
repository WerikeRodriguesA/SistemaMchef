import mongo from '../mongo.js'
import { ObjectId } from 'mongodb'
import crypto from 'crypto'

const collectionName = 'users'

export default class UsersDataAccess {
    async getUsers() {
        return await mongo.db.collection(collectionName).find().toArray()
    }



    async deleteUser() {

    }


    async updateUser() {

    }
}