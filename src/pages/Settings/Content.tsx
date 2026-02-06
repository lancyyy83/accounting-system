function Content() {
    const settingsOptions = [
        {
            title: 'General Settings',
            description:
                'Agency profile, fiscal year, currency, and system behavior.',
            action: 'Configure',
        },
        {
            title: 'Chart of Accounts (UACS)',
            description:
                'Manage standardized account codes and classifications',
            action: 'Manage UACS',
        },
        {
            title: ' Asset & Depreciation Rules',
            description:
                'Asset categories, useful life, and depreciation methods',
            action: 'Set Rules',
        },
        {
            title: 'Budget Control Settings',
            description:
                'Appropriation limits, allotments, and obligation rules',
            action: 'Configure',
        },
        {
            title: 'Transaction Rules',
            description: 'Accrual settings, JEV generation, and entry controls',
            action: 'Configure',
        },
        {
            title: 'Approval Workflow',
            description: 'Approval levels and posting rules',
            action: 'Manage Workflow',
        },
        {
            title: 'User & Role Management',
            description:
                'Agency profile, fiscal year, currency, and system behavior.',
            action: 'Manage Users',
        },
        {
            title: 'Audit Trail & Logs',
            description: 'Track changes and monitor system activities',
            action: 'View Logs',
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
                                    <div
                                        className="settings-card p-3 shadow-sm mb-4"
                                        key={index}
                                    >
                                        <h5 className="text text-green">
                                            {option.title}
                                        </h5>
                                        <p className="text text-muted">
                                            {option.description}
                                        </p>
                                        <button className="btn btn-primary mx-auto d-block">
                                            {option.action}
                                        </button>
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
