import express from 'express'
import cors from 'cors'
import pkg from 'pg'
import dotenv from 'dotenv'
import usersRouter from './routes/users.js'
import userlogsRouter from './routes/userlogs.js'
import departmentsRouter from './routes/departments.js'
import fundsRouter from './routes/funds.js'
import budgetAllocationsRouter from './routes/budgetAllocations.js'
import obligationsRouter from './routes/obligations.js'
import bugetMonitoringRouter from './routes/budgetMonitoring.js'
import jevRouter from './routes/jev.js'
import assetsRouter from './routes/assets.js'
import reportsRouter from './routes/reports.js'
import obrValidationRouter from './routes/obrValidation.js'
import auditTrailRouter from './routes/auditTrail.js'
import vendorRouter from './routes/vendor.js'
import exchangeRatesRouter from './routes/exchangeRates.js'
import orgStructureRouter from './routes/orgStructure.js'
import branchesRouter from './routes/branches.js'

dotenv.config()

import { pool } from './db.js'

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/users', usersRouter)
app.use('/api/userlogs', userlogsRouter)
app.use('/api/departments', departmentsRouter)
app.use('/api/funds', fundsRouter)
app.use('/api/budget-allocations', budgetAllocationsRouter)
app.use('/api/obligations', obligationsRouter)
app.use('/api/budget-monitoring', bugetMonitoringRouter)
app.use('/api/jev', jevRouter)
app.use('/api/assets', assetsRouter)
app.use('/api/reports', reportsRouter)
app.use('/api/obr-validation', obrValidationRouter)
app.use('/api/audit-trail', auditTrailRouter)
app.use('/api/vendors', vendorRouter)
app.use('/api/exchange-rates', exchangeRatesRouter)
app.use('/api/org-structure', orgStructureRouter)
app.use('/api/branches', branchesRouter)

app.listen(3001, '0.0.0.0', () => {
    const API_BASE_URL = 'http://localhost:3001/api'
    console.log('Server running on port 3001')
    console.log('API_BASE_URL:', API_BASE_URL)
})
