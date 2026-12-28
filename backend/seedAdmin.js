
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
require('dotenv').config()

const Admin = require('./models/Admin')

async function createAdmin() {

    try {

        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error('Admin environment variables are missing.')
        }

        if (ADMIN_PASSWORD.length < 8) {
            throw new Error('Admin password must contain at least 8 characters.')
        }

        await mongoose.connect(process.env.MONGO_URI)

        const email = ADMIN_EMAIL.trim().toLowerCase()

        const existingAdmin = await Admin.findOne({ email })

        if (existingAdmin) {
            console.log('Admin account already exists!')
            return
        }

        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10)

        await Admin.create({
            name: ADMIN_NAME,
            email,
            password: hashedPassword,
            role: 'admin'
        })

        console.log('Admin account created successfully!')

    } catch (error) {

        console.error('Admin Setup Error:', error.message)

    } finally {

        await mongoose.disconnect()

    }

}

createAdmin()
