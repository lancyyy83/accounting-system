import express from 'express'
import cors from 'cors'
import pkg from 'pg'
import dotenv from 'dotenv'
import usersRouter from './routes/users.js'
import userlogsRouter from './routes/userlogs.js'
import departmentsRouter from './routes/departments.js'
import fundsRouter from './routes/funds.js'
import budgetAllocationsRouter from './routes/budgetAllocations.js'
import assetregistry from './routes/assetregistry.js'
import obligationsRouter from './routes/obligations.js'
import jevRouter from './routes/jev.js'
import reportsRouter from './routes/reports.js'

dotenv.config()

const { Pool } = pkg

export const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
})

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/users', usersRouter)
app.use('/api/userlogs', userlogsRouter)
app.use('/api/departments', departmentsRouter)
app.use('/api/funds', fundsRouter)
app.use('/api/budget-allocations', budgetAllocationsRouter)
app.use('/api/obligations', obligationsRouter)
app.use('/api/jev', jevRouter)
app.use('/api/reports', reportsRouter)

app.listen(3001, () => {
    console.log('Server is running on port 3001')
})
