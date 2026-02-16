import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import logo from '../assets/logo.png'
import { hasAccess, getUserAccessLevel } from '../config/routeAccess'

function Sidebar({
    activeButton,
    isOpen,
}: {
    activeButton: string
    isOpen: boolean
}) {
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
            label: 'Obligation Requests',
            icon: <i className="bi bi-file-earmark-text"></i>,
            path: '/obligation-requests',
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
        return menuItems.filter((item) =>
            hasAccess(item.path, userAccessLevel)
        )
    }, [userAccessLevel])

    return (
        <div
            className={`sidebar-main-container pt-3 ${isOpen ? 'sidebar-open' : 'sidebar-closed'
                }`}
        >
            <div className="row">
                <div className="col-12">
                    <img className="logo" src={logo} alt="Sidebar Logo" />
                </div>

                <div className="col-12 mt-5">
                    <div className="buttons-container">
                        {visibleMenuItems.map((item) => (
                            <Link
                                to={item.path}
                                className={`btn sidebar text-start pt-2 mb-2 ${activeButton === item.label
                                    ? 'active'
                                    : ''
                                    }`}
                                key={item.label}
                            >
                                <span className="me-2">
                                    {item.icon}
                                </span>
                                {item.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Sidebar
