import './styles/style.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard/Dashboard'
import BudgetMonitoring from './pages/BudgetMonitoring/BudgetMonitoring'
import TransactionEntry from './pages/TransactionEntry/TransactionEntry'
import Approval from './pages/Approval/Approval'
import AssetRegistry from './pages/AssetRegistry/AssetRegistry'
import Reports from './pages/Reports/Reports'
import Settings from './pages/Settings/Setting'
import BudgetControl from './pages/Reports/modules/BudgetControl/BudgetControl'
import Obligation from './pages/Obr/ObligationRequest'

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route
                    path="/budget-monitoring"
                    element={<BudgetMonitoring />}
                />
                <Route
                    path="/transaction-entry"
                    element={<TransactionEntry />}
                />
                <Route path="/approval-queue" element={<Approval />} />
                <Route path="/asset-registry" element={<AssetRegistry />} />
                <Route path="/obligation-requests" element={<Obligation />} />
                <Route path="/reports-gallery" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
                <Route
                    path="/settings/budget-control"
                    element={<BudgetControl />}
                />
            </Routes>
        </BrowserRouter>
    )
}

export default App
