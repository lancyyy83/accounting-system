import './styles/style.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SidebarProvider } from './context/SidebarContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard/Dashboard'
import BudgetMonitoring from './pages/BudgetMonitoring/BudgetMonitoring'
import TransactionEntry from './pages/TransactionEntry/TransactionEntry'
import Approval from './pages/Approval/Approval'
import AssetRegistry from './pages/AssetRegistry/AssetRegistry'
import Reports from './pages/Reports/Reports'
import Settings from './pages/Settings/Setting'
import BudgetControl from './pages/Settings/Components/FBudgetControl/BudgetControl'
import Obligation from './pages/Obr/ObligationRequest'
import General from './pages/Settings/Components/FGeneral/General'
import Charts from './pages/Settings/Components/FCharts/Charts'
import AssetsDepreciation from './pages/Settings/Components/FAssetsDepreciation/AssetsDepreciation'
import WorkFlow from './pages/Settings/Components/FWorkFlow/WorkFlow'
import TransactionRules from './pages/Settings/Components/FTransactionRules/TransactionRules'
import UserRole from './pages/Settings/Components/FUserRole/UserRole'
import AuditTrail from './pages/Settings/Components/FAuditTrail/AuditTrail'
import UserLogs from './pages/Settings/Components/FUserLogs/UserLogs'
import Departments from './pages/Settings/Components/FDepartments/Departments'
import Liability from './pages/Liability/Liability'
import Vendors from './pages/Settings/Components/FVendors/Vendors'
import Ledger from './pages/GeneralLedger/Ledger'
import AccountsPayable from './pages/AccountsPayable/Templates'
import ChartsOfAccounts from './pages/ChartsofAccount/ChartsofAccounts'

function App() {
    return (
        <BrowserRouter>
            <SidebarProvider>
                <Routes>
                    <Route path="/" element={<Navigate to="/login" replace />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/budget-monitoring"
                        element={
                            <ProtectedRoute>
                                <BudgetMonitoring />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/transaction-entry"
                        element={
                            <ProtectedRoute>
                                <TransactionEntry />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/approval-queue"
                        element={
                            <ProtectedRoute>
                                <Approval />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/asset-registry"
                        element={
                            <ProtectedRoute>
                                <AssetRegistry />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/obligation-requests"
                        element={
                            <ProtectedRoute>
                                <Obligation />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/reports-gallery"
                        element={
                            <ProtectedRoute>
                                <Reports />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/liabilities"
                        element={
                            <ProtectedRoute>
                                <Liability />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/general-ledger"
                        element={
                            <ProtectedRoute>
                                <Ledger />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/accounts-payable"
                        element={
                            <ProtectedRoute>
                                <AccountsPayable />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/charts-of-accounts"
                        element={
                            <ProtectedRoute>
                                <ChartsOfAccounts />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/settings"
                        element={
                            <ProtectedRoute>
                                <Settings />
                            </ProtectedRoute>
                        }
                    />

                    {/* Settings Sub-routes */}
                    <Route
                        path="/settings/general"
                        element={
                            <ProtectedRoute>
                                <General />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/settings/charts"
                        element={
                            <ProtectedRoute>
                                <Charts />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/settings/assets-depreciation"
                        element={
                            <ProtectedRoute>
                                <AssetsDepreciation />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/settings/budget-control"
                        element={
                            <ProtectedRoute>
                                <BudgetControl />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/settings/work-flow"
                        element={
                            <ProtectedRoute>
                                <WorkFlow />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/settings/transaction-rules"
                        element={
                            <ProtectedRoute>
                                <TransactionRules />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/settings/user-management"
                        element={
                            <ProtectedRoute>
                                <UserRole />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/settings/audit-trail"
                        element={
                            <ProtectedRoute>
                                <AuditTrail />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/settings/user-logs"
                        element={
                            <ProtectedRoute>
                                <UserLogs />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/settings/departments"
                        element={
                            <ProtectedRoute>
                                <Departments />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/settings/Vendors"
                        element={
                            <ProtectedRoute>
                                <Vendors />
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </SidebarProvider>
        </BrowserRouter>
    )
}

export default App
