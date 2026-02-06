import React from 'react'

function MainDashboard() {
    const transactions = [
        {
            id: 1,
            title: 'Text line',
            type: 'Incoming',
            time: '10:42 PM',
            amount: '+ Php409.00',
            date: '5 August, 2023',
        },
        {
            id: 2,
            title: 'Text line',
            type: 'Outgoing',
            time: '08:42 PM',
            amount: '- Php339.00',
            date: '5 August, 2023',
        },
        {
            id: 3,
            title: 'Text line',
            type: 'Incoming',
            time: '10:42 PM',
            amount: '+ Php409.00',
            date: '4 August, 2023',
        },
        {
            id: 4,
            title: 'Text line',
            type: 'Outgoing',
            time: '08:42 PM',
            amount: '- Php439.00',
            date: '4 August, 2023',
        },
        {
            id: 5,
            title: 'Text line',
            type: 'Outgoing',
            time: '07:21 PM',
            amount: '- Php731.00',
            date: '4 August, 2023',
        },
    ]

    const groupedTransactions = transactions.reduce(
        (groups: any, transaction) => {
            const date = transaction.date
            if (!groups[date]) groups[date] = []
            groups[date].push(transaction)
            return groups
        },
        {},
    )

    const getTransactionDetails = (amount: string) => {
        const isPositive = amount.startsWith('+')
        return {
            statusClass: isPositive ? 'ds-incoming' : 'ds-outgoing',
            iconClass: isPositive
                ? 'bi-arrow-up-right-square'
                : 'bi-arrow-down-right-square',
            textClass: isPositive ? 'ds-text-green' : 'ds-text-red',
        }
    }

    return (
        <div className="main-dashboard-container p-4">
            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="dashboard-card p-4 mb-4 shadow-main">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="text bold mb-0">Cash Summary</h5>
                            <div className="chart-legend">
                                <span className="legend-item active">Day</span>
                                <span className="legend-item">Week</span>
                                <span className="legend-item">Month</span>
                            </div>
                        </div>
                        <div className="chart-placeholder">
                            <svg viewBox="0 0 800 300" className="w-100 h-100">
                                <defs>
                                    <linearGradient
                                        id="chartGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor="#6FAB23"
                                            stopOpacity="0.2"
                                        />
                                        <stop
                                            offset="100%"
                                            stopColor="#6FAB23"
                                            stopOpacity="0"
                                        />
                                    </linearGradient>
                                </defs>
                                <path
                                    d="M0,150 Q50,120 100,180 T200,140 T300,160 T400,200 T510,105 T600,180 T700,150 T800,120"
                                    fill="none"
                                    stroke="#6FAB23"
                                    strokeWidth="3"
                                />
                                <path
                                    d="M0,150 Q50,120 100,180 T200,140 T300,160 T400,200 T510,105 T600,180 T700,150 T800,120 V300 H0 Z"
                                    fill="url(#chartGradient)"
                                />
                                <circle
                                    cx="510"
                                    cy="105"
                                    r="5"
                                    fill="#6FAB23"
                                />
                                <line
                                    x1="510"
                                    y1="105"
                                    x2="510"
                                    y2="280"
                                    stroke="#6FAB23"
                                    strokeDasharray="4"
                                />
                                <rect
                                    x="490"
                                    y="70"
                                    width="45"
                                    height="25"
                                    rx="4"
                                    fill="#6FAB23"
                                />
                                <text
                                    x="512.5"
                                    y="87"
                                    textAnchor="middle"
                                    fill="white"
                                    fontSize="11"
                                    fontWeight="bold"
                                >
                                    +4,350
                                </text>
                            </svg>
                            <div className="d-flex justify-content-between mt-2 text-muted text small">
                                <span>Aug 1</span>
                                <span>Aug 2</span>
                                <span>Aug 3</span>
                                <span>Aug 4</span>
                                <span className="text-green text bold">
                                    Aug 5
                                </span>
                                <span>Aug 6</span>
                                <span>Aug 7</span>
                                <span>Aug 8</span>
                                <span>Aug 9</span>
                            </div>
                        </div>
                    </div>
                    <div className="dashboard-card p-4 shadow-main">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <p className="text-muted text small mb-1">
                                    Total Budget: 100,000
                                </p>
                                <h5 className="text bold mb-0">
                                    Budget Used:{' '}
                                    <span className="text-muted fw-normal">
                                        Php35,000/ Php100,000
                                    </span>
                                </h5>
                            </div>
                            <div className="budget-badge text-green text bold">
                                35%
                            </div>
                        </div>
                        <div className="progress progress-custom mb-4">
                            <div
                                className="progress-bar bg-green"
                                role="progressbar"
                                style={{ width: '35%' }}
                                aria-valuenow={35}
                                aria-valuemin={0}
                                aria-valuemax={100}
                            ></div>
                        </div>
                        <div className="recent-changes-container">
                            <p className="text bold mb-2">Recent Changes</p>
                            <div className="placeholder-box"></div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="dashboard-card p-4 mb-4 shadow-main">
                        <h5 className="text bold mb-1">Summary</h5>
                        <p className="text-muted text small mb-4">
                            Aug 1, 2023 - Aug 31, 2023
                        </p>
                        <div className="row g-3">
                            <div className="col-6">
                                <p className="summary-value mb-0">Php30.4K</p>
                                <p className="summary-label text-muted">
                                    Revenue
                                </p>
                            </div>
                            <div className="col-6">
                                <p className="summary-value mb-0">Php3.6K</p>
                                <p className="summary-label text-muted">
                                    Orders
                                </p>
                            </div>
                            <div className="col-6">
                                <p className="summary-value mb-0">Php423K</p>
                                <p className="summary-label text-muted">
                                    Avg. Order Value
                                </p>
                            </div>
                            <div className="col-6">
                                <p className="summary-value mb-0">Php13.4K</p>
                                <p className="summary-label text-muted">
                                    Net Profit
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="dashboard-card p-4 shadow-main">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="text bold mb-0">
                                Recent Transactions
                            </h5>
                            <span className="text-green text bold cursor-pointer text small">
                                See All
                            </span>
                        </div>

                        <div className="transactions-list">
                            {Object.keys(groupedTransactions).map(
                                (date, index) => (
                                    <React.Fragment key={date}>
                                        <p
                                            className={`text bold text small mb-3 text-dark ${index > 0 ? 'mt-4' : ''}`}
                                        >
                                            {date}
                                        </p>
                                        {groupedTransactions[date].map(
                                            (tx: any) => {
                                                const details =
                                                    getTransactionDetails(
                                                        tx.amount,
                                                    )
                                                return (
                                                    <div
                                                        key={tx.id}
                                                        className="transaction-item d-flex align-items-start mb-4"
                                                    >
                                                        <div
                                                            className={`ds-tx-icon ${details.statusClass} me-3`}
                                                        >
                                                            <i
                                                                className={`bi ${details.iconClass}`}
                                                            ></i>
                                                        </div>
                                                        <div className="flex-grow-1">
                                                            <div className="d-flex justify-content-between align-items-center mb-0">
                                                                <p
                                                                    className="mb-0 text bold"
                                                                    style={{
                                                                        fontSize:
                                                                            '18px',
                                                                    }}
                                                                >
                                                                    {tx.title}
                                                                </p>
                                                                <p
                                                                    className="mb-0 extra-small-text text-muted text-center"
                                                                    style={{
                                                                        width: '80px',
                                                                    }}
                                                                >
                                                                    {tx.time}
                                                                </p>
                                                                <p
                                                                    className={`mb-0 text bold text small ${details.textClass}`}
                                                                    style={{
                                                                        width: '80px',
                                                                        textAlign:
                                                                            'right',
                                                                    }}
                                                                >
                                                                    {tx.amount}
                                                                </p>
                                                            </div>
                                                            <p
                                                                className={`mb-0 extra-small-text ${details.textClass}`}
                                                            >
                                                                {tx.type}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )
                                            },
                                        )}
                                    </React.Fragment>
                                ),
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MainDashboard
