import React, { useState, useRef } from 'react'

function Content() {
    interface DraftEntry {
        no: number
        jevNo: string
        date: string
        uacsCode: string
        description: string
        debitAmount: string
        creditAmount: string
        payee: string
        fundCluster: string
        attachment: string
    }
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [selectedDraftId, setSelectedDraftId] = useState<number | null>(1)
    const [showModal, setShowModal] = useState(false)

    const [formData, setFormData] = useState({
        date: '01/01/1999',
        uacsCode: '5-02-03-10',
        description: '',
        debitAmount: '0.00',
        creditAmount: '0.00',
        payee: 'NKTI',
        fundCluster: 'Regular Agency Fund',
        attachment: '-',
    })

    const [draftList, setDraftList] = useState<DraftEntry[]>([
        {
            no: 1,
            jevNo: 'JEV-2602-0001',
            date: '01/01/1999',
            uacsCode: '5-02-03-10',
            description: 'Sample Transaction 1',
            debitAmount: '0.00',
            creditAmount: '0.00',
            payee: 'NKTI',
            fundCluster: 'Regular Agency Fund',
            attachment: '-',
        },
        {
            no: 2,
            jevNo: 'JEV-2602-0002',
            date: '01/01/1999',
            uacsCode: '5-02-03-10',
            description: 'Sample Transaction 2',
            debitAmount: '0.00',
            creditAmount: '0.00',
            payee: 'NKTI',
            fundCluster: 'Regular Agency Fund',
            attachment: '-',
        },
        {
            no: 3,
            jevNo: 'JEV-2602-0003',
            date: '01/01/1999',
            uacsCode: '5-02-03-10',
            description: 'Sample Transaction 3',
            debitAmount: '0.00',
            creditAmount: '0.00',
            payee: 'NKTI',
            fundCluster: 'Regular Agency Fund',
            attachment: '-',
        },
    ])

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleSaveDraft = () => {
        const nextNo = draftList.length + 1
        const jevNo = `JEV-2602-${nextNo.toString().padStart(4, '0')}`
        const newEntry: DraftEntry = { no: nextNo, jevNo, ...formData }
        setDraftList([newEntry, ...draftList])
        setFormData((prev) => ({ ...prev, description: '' }))
    }

    const selectedEntry =
        draftList.find((d) => d.no === selectedDraftId) || draftList[0]

    return (
        <div className="row g-4 mb-5 p-4">
            <div className="col-lg-7">
                <div className="unified-transaction-card shadow-main h-100">
                    <div className="jev-header-area">
                        <div className="header-icon">
                            <i className="bi bi-journal-text"></i>
                        </div>
                        <h2 className="unified-title">Journal Entry Voucher</h2>
                        <p className="header-subtitle">
                            Create and manage transaction entries
                        </p>
                    </div>

                    <div className="unified-card-body p-4 pt-0">
                        <form className="unified-form mt-4">
                            <div className="form-group-modern">
                                <label className="form-label-modern">
                                    <i className="bi bi-calendar3 me-2"></i>
                                    Date
                                </label>
                                <input
                                    type="text"
                                    name="date"
                                    className="form-control"
                                    value={formData.date}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div className="form-group-modern">
                                <label className="form-label-modern">
                                    <i className="bi bi-hash me-2"></i>
                                    UACS Code
                                </label>
                                <input
                                    type="text"
                                    name="uacsCode"
                                    className="form-control"
                                    value={formData.uacsCode}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div className="form-group-modern">
                                <label className="form-label-modern">
                                    <i className="bi bi-text-left me-2"></i>
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    className="form-control"
                                    rows={4}
                                    placeholder="Enter transaction description..."
                                    value={formData.description}
                                    onChange={handleInputChange}
                                ></textarea>
                            </div>

                            <div className="row g-3">
                                <div className="col-md-6">
                                    <div className="form-group-modern">
                                        <label className="form-label-modern">
                                            <i className="bi bi-arrow-up-circle me-2"></i>
                                            Debit Amount
                                        </label>
                                        <input
                                            type="text"
                                            name="debitAmount"
                                            className="form-control"
                                            value={formData.debitAmount}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="form-group-modern">
                                        <label className="form-label-modern">
                                            <i className="bi bi-arrow-down-circle me-2"></i>
                                            Credit Amount
                                        </label>
                                        <input
                                            type="text"
                                            name="creditAmount"
                                            className="form-control"
                                            value={formData.creditAmount}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="form-group-modern">
                                <label className="form-label-modern">
                                    <i className="bi bi-person-badge me-2"></i>
                                    Payee
                                </label>
                                <input
                                    type="text"
                                    name="payee"
                                    className="form-control"
                                    value={formData.payee}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div className="form-group-modern">
                                <label className="form-label-modern">
                                    <i className="bi bi-bank me-2"></i>
                                    Fund Cluster
                                </label>
                                <input
                                    type="text"
                                    name="fundCluster"
                                    className="form-control"
                                    value={formData.fundCluster}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div className="form-group-modern">
                                <label className="form-label-modern">
                                    <i className="bi bi-paperclip me-2"></i>
                                    Attachment
                                </label>
                                <div className="attachment-input-group">
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={formData.attachment}
                                        readOnly
                                    />
                                    <button
                                        type="button"
                                        className="btn-attachment"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                    >
                                        <i className="bi bi-folder2-open me-2"></i>
                                        Browse
                                    </button>
                                </div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    style={{ display: 'none' }}
                                    onChange={(e) => {
                                        if (e.target.files?.[0])
                                            setFormData({
                                                ...formData,
                                                attachment:
                                                    e.target.files[0].name,
                                            })
                                    }}
                                />
                            </div>

                            <div className="form-actions">
                                <button
                                    type="button"
                                    className="btn btn-outline-primary"
                                    onClick={handleSaveDraft}
                                >
                                    <i className="bi bi-file-earmark-plus"></i>
                                    Save to Draft
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                >
                                    <i className="bi bi-check-circle"></i>
                                    Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <div className="col-lg-5">
                <div className="unified-transaction-card shadow-main h-100 d-flex flex-column">
                    <div className="draft-header-area">
                        <div className="header-icon">
                            <i className="bi bi-list-ul"></i>
                        </div>
                        <h2 className="unified-title">Draft List</h2>
                        <p className="header-subtitle">
                            {draftList.length} draft{' '}
                            {draftList.length === 1 ? 'entry' : 'entries'}
                        </p>
                    </div>

                    <div className="unified-card-body p-0 d-flex flex-column flex-grow-1">
                        <div className="unified-draft-table-box mt-2 flex-grow-1">
                            <div className="unified-scroller">
                                <table className="table bold-draft-table">
                                    <thead>
                                        <tr>
                                            <th className="th-sticky-no">No</th>
                                            <th className="th-sticky-jev">
                                                JEV No.
                                            </th>
                                            <th>Date</th>
                                            <th>UACS Fund</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {draftList.map((d) => (
                                            <tr
                                                key={d.no}
                                                onClick={() => {
                                                    setSelectedDraftId(d.no)
                                                    setShowModal(true)
                                                }}
                                                className={
                                                    selectedDraftId === d.no
                                                        ? 'active'
                                                        : ''
                                                }
                                            >
                                                <td className="td-bold-no">
                                                    {d.no}
                                                </td>
                                                <td className="td-bold-jev">
                                                    {d.jevNo}
                                                </td>
                                                <td>{d.date}</td>
                                                <td>{d.uacsCode}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showModal && selectedEntry && (
                <div
                    className="jev-modal-backdrop"
                    onClick={() => setShowModal(false)}
                >
                    <div
                        className="jev-modal-box"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header-modern">
                            <div>
                                <h4 className="modal-title">Entry Details</h4>
                                <span className="modal-subtitle">
                                    {selectedEntry.jevNo}
                                </span>
                            </div>
                            <button
                                className="btn-close-modern"
                                onClick={() => setShowModal(false)}
                            >
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>
                        <div className="modal-body-modern">
                            <div className="detail-grid">
                                <div className="detail-item">
                                    <span className="detail-label">
                                        <i className="bi bi-calendar3 me-2"></i>
                                        Date
                                    </span>
                                    <span className="detail-value">
                                        {selectedEntry.date}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">
                                        <i className="bi bi-person-badge me-2"></i>
                                        Payee
                                    </span>
                                    <span className="detail-value">
                                        {selectedEntry.payee}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">
                                        <i className="bi bi-hash me-2"></i>UACS
                                        Code
                                    </span>
                                    <span className="detail-value">
                                        {selectedEntry.uacsCode}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">
                                        <i className="bi bi-arrow-up-circle me-2"></i>
                                        Debit Amount
                                    </span>
                                    <span className="detail-value amount-debit">
                                        ₱ {selectedEntry.debitAmount}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">
                                        <i className="bi bi-arrow-down-circle me-2"></i>
                                        Credit Amount
                                    </span>
                                    <span className="detail-value amount-credit">
                                        ₱ {selectedEntry.creditAmount}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">
                                        <i className="bi bi-bank me-2"></i>Fund
                                        Cluster
                                    </span>
                                    <span className="detail-value">
                                        {selectedEntry.fundCluster}
                                    </span>
                                </div>
                            </div>
                            <div className="description-box">
                                <div className="description-label">
                                    <i className="bi bi-text-left me-2"></i>
                                    Description
                                </div>
                                <div className="description-content">
                                    {selectedEntry.description ||
                                        'No description provided'}
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer-modern">
                            <button
                                className="btn btn-outline-primary"
                                onClick={() => setShowModal(false)}
                            >
                                Close
                            </button>
                            <button className="btn btn-primary">
                                <i className="bi bi-printer"></i>
                                Print
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Content
