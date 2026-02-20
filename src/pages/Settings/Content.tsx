import { time } from 'framer-motion'
import { desc, path } from 'framer-motion/client'
import { Link } from 'react-router-dom'

function Content() {
    const settingsOptions = [
        {
            title: 'General Settings',
            description: 'Agency profile, fiscal year, currency, and system behavior.',
            action: 'Configure',
            path: '/settings/general',
        },
        {
            title: 'Organizational Management',
            description: 'Manage agency departments, units, and hierarchical structure',
            action: 'Manage Organization',
            path: '/settings/departments',
        },
        {
            title: 'Chart of Accounts (UACS)',
            description: 'Manage standardized account codes and classifications',
            action: 'Manage UACS',
            path: '/settings/charts',
        },
        {
            title: ' Asset & Depreciation Rules',
            description: 'Asset categories, useful life, and depreciation methods',
            action: 'Set Rules',
            path: '/settings/assets-depreciation',
        },
        {
            title: 'Budget Control Settings',
            description: 'Appropriation limits, allotments, and obligation rules',
            action: 'Configure',
            path: '/settings/budget-control',
        },
        {
            title: 'Transaction Rules',
            description: 'Accrual settings, JEV generation, and entry controls',
            action: 'Configure',
            path: '/settings/transaction-rules',
        },
        {
            title: 'Approval Workflow',
            description: 'Approval levels and posting rules',
            action: 'Manage Workflow',
            path: '/settings/work-flow',
        },
        {
            title: 'User & Role Management',
            description: 'Manage users, roles, and permissions within the system.',
            action: 'Manage Users',
            path: '/settings/user-management',
        },
        {
            title: 'Audit Trail & Logs',
            description: 'Track changes and monitor system activities',
            action: 'View Logs',
            path: '/settings/audit-trail',
        },
        {
            title: 'User Logs',
            description: 'Track user activities and monitor system usage',
            action: 'View Logs',
            path: '/settings/user-logs',
        },
        {
            title: 'Departments',
            description: 'Manage agency departments and organizational units',
            action: 'Manage Departments',
            path: '/settings/departments',
        },
                {
            title: 'Vendors',
            description: 'Manage vendor information and supplier details',
            action: 'Manage Vendors',
            path: '/settings/vendors',
        },
    ]

    return (
        <div className="p-4">
            <div className="settings-content-container p-4 shadow-main">
                <div className="row">
                    <div className="col-12">
                        <h5 className="text fw-bold">Settings</h5>

                        <div className="row">
                            {settingsOptions.map((option, index) => (
                                <div className="col-6">
                                    <div className="settings-card p-3 shadow-sm mb-4" key={index}>
                                        <h5 className="text text-green">{option.title}</h5>
                                        <p className="text text-muted">{option.description}</p>
                                        <Link to={option.path} className="btn btn-primary mx-auto d-block">
                                            {option.action}
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Content
