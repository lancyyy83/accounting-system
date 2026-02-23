import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import logo from '../assets/logo.png'
import { hasAccess, getUserAccessLevel } from '../config/routeAccess'
import { useSidebar } from '../context/SidebarContext'

function Sidebar({ activeButton }: { activeButton: string }) {
    const { isCollapsed, toggleSidebar } = useSidebar()
    const userAccessLevel = getUserAccessLevel()

    const menuItems = [
        {
            label: 'Dashboard',
            icon: <i className="bi bi-pc-display-horizontal"></i>,
            path: '/dashboard',
        },
        {
            label: 'Budget Monitoring',
            icon: <i className="bi bi-bar-chart-line"></i>,
            path: '/budget-monitoring',
        },
        {
            label: 'General Ledger',
            icon: <i className="bi bi-book"></i>,
            path: '/general-ledger',
        },
        {
            label: 'Obligation Requests',
            icon: <i className="bi bi-file-earmark-text"></i>,
            path: '/obligation-requests',
        },
        {
            label: 'Accounts Payable',
            icon: <i className="bi bi-credit-card"></i>,
            path: '/accounts-payable',
        },
        {
            label: 'Transaction Entry',
            icon: <i className="bi bi-journal-plus"></i>,
            path: '/transaction-entry',
        },
        {
            label: 'Liabilities',
            icon: <i className="bi bi-wallet2"></i>,
            path: '/liabilities',
        },
        {
            label: 'Approval Queue',
            icon: <i className="bi bi-check2-square"></i>,
            path: '/approval-queue',
        },
        {
            label: 'Asset Registry',
            icon: <i className="bi bi-box-seam"></i>,
            path: '/asset-registry',
        },
        {
            label: 'Charts of Accounts',
            icon: <i className="bi bi-kanban"></i>,
            path: '/charts-of-accounts',
        },
        {
            label: 'Reports Gallery',
            icon: <i className="bi bi-graph-up"></i>,
            path: '/reports-gallery',
        },
        {
            label: 'Settings',
            icon: <i className="bi bi-gear"></i>,
            path: '/settings',
        },
    ]

    const visibleMenuItems = useMemo(() => {
        if (userAccessLevel === null) return []
        return menuItems.filter((item) => hasAccess(item.path, userAccessLevel))
    }, [userAccessLevel])

    return (
        <div className={`sidebar-main-container pt-3 ${isCollapsed ? 'collapsed' : ''}`}>
            <div className="row align-items-center mb-4">
                <div className="col-12 d-flex justify-content-between align-items-center px-4">
                    {!isCollapsed && <img className="logo" src={logo} alt="Sidebar Logo" />}
                    <button className={`btn toggle-btn ${isCollapsed ? 'mx-auto' : 'ms-auto'}`} onClick={toggleSidebar}>
                        <i className={`bi ${isCollapsed ? 'bi-list' : 'bi-layout-sidebar-inset'}`}></i>
                    </button>
                </div>

                <div className="col-12 mt-4">
                    <div className="buttons-container px-2">
                        {visibleMenuItems.map((item) => (
                            <Link to={item.path} className={`btn sidebar text-start pt-2 mb-2 ${activeButton === item.label ? 'active' : ''} ${isCollapsed ? 'collapsed' : ''}`} key={item.label} title={isCollapsed ? item.label : ''}>
                                <span className={isCollapsed ? '' : 'me-2'}>{item.icon}</span>
                                {!isCollapsed && <span>{item.label}</span>}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Sidebar
