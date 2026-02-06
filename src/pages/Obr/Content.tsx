import { useState } from 'react'

interface ObrLineItem {
    id: number
    particulars: string
    uacsCode: string
    amount: number
}

function Content() {
    const [formData, setFormData] = useState({
        obrNumber: 'OBR-2026-0001',
        date: '2026-02-05',
        payee: '',
        address: '',
        fundCluster: 'Regular Agency Fund',
        responsibility: 'General Administration and Support',
        mfoPayCode: 'MOOE',
        purpose: '',
    })

    const [lineItems, setLineItems] = useState<ObrLineItem[]>([
        { id: 1, particulars: '', uacsCode: '', amount: 0 },
    ])

    const handleInputChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
    ) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleLineItemChange = (
        id: number,
        field: keyof ObrLineItem,
        value: string | number,
    ) => {
        setLineItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, [field]: value } : item,
            ),
        )
    }

    const addLineItem = () => {
        const newId = Math.max(...lineItems.map((i) => i.id), 0) + 1
        setLineItems([
            ...lineItems,
            { id: newId, particulars: '', uacsCode: '', amount: 0 },
        ])
    }

    const removeLineItem = (id: number) => {
        if (lineItems.length > 1) {
            setLineItems(lineItems.filter((item) => item.id !== id))
        }
    }

    const totalAmount = lineItems.reduce(
        (sum, item) => sum + (Number(item.amount) || 0),
        0,
    )

    return (
        <div className="page-surface p-4">
            <div className="obr-container p-4 shadow-main">
                <div className="obr-header">
                    <div>
                        <h5 className="obr-title text bold">
                            Obligation Request
                        </h5>
                        <p className="obr-subtitle">
                            <i className="bi bi-file-earmark-text me-2"></i>
                            Create and manage obligation requests
                        </p>
                    </div>
                    <div className="obr-number-badge">
                        <i className="bi bi-hash"></i>
                        {formData.obrNumber}
                    </div>
                </div>

                <form className="obr-form">
                    {/* Basic Information Section */}
                    <div className="form-section">
                        <h6 className="section-title">
                            <i className="bi bi-info-circle me-2"></i>
                            Basic Information
                        </h6>

                        <div className="row g-3">
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-calendar3 me-2"></i>
                                        Date
                                    </label>
                                    <input
                                        type="date"
                                        name="date"
                                        className="form-control"
                                        value={formData.date}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-building me-2"></i>
                                        Fund Cluster
                                    </label>
                                    <select
                                        name="fundCluster"
                                        className="form-control"
                                        value={formData.fundCluster}
                                        onChange={handleInputChange}
                                    >
                                        <option>Regular Agency Fund</option>
                                        <option>Special Account</option>
                                        <option>Trust Fund</option>
                                    </select>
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
                                placeholder="Enter payee name"
                                value={formData.payee}
                                onChange={handleInputChange}
                            />
                        </div>

                        <div className="form-group-modern">
                            <label className="form-label-modern">
                                <i className="bi bi-geo-alt me-2"></i>
                                Address
                            </label>
                            <input
                                type="text"
                                name="address"
                                className="form-control"
                                placeholder="Enter address"
                                value={formData.address}
                                onChange={handleInputChange}
                            />
                        </div>
                    </div>

                    {/* Classification Section */}
                    <div className="form-section">
                        <h6 className="section-title">
                            <i className="bi bi-diagram-3 me-2"></i>
                            Classification
                        </h6>

                        <div className="row g-3">
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-briefcase me-2"></i>
                                        Responsibility Center
                                    </label>
                                    <input
                                        type="text"
                                        name="responsibility"
                                        className="form-control"
                                        value={formData.responsibility}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-tag me-2"></i>
                                        MFO/PAP Code
                                    </label>
                                    <input
                                        type="text"
                                        name="mfoPayCode"
                                        className="form-control"
                                        value={formData.mfoPayCode}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-group-modern">
                            <label className="form-label-modern">
                                <i className="bi bi-text-left me-2"></i>
                                Purpose
                            </label>
                            <textarea
                                name="purpose"
                                className="form-control"
                                rows={3}
                                placeholder="Enter purpose of obligation"
                                value={formData.purpose}
                                onChange={handleInputChange}
                            ></textarea>
                        </div>
                    </div>

                    {/* Line Items Section */}
                    <div className="form-section">
                        <div className="section-header">
                            <h6 className="section-title">
                                <i className="bi bi-list-ul me-2"></i>
                                Particulars & Amounts
                            </h6>
                            <button
                                type="button"
                                className="btn-add-line"
                                onClick={addLineItem}
                            >
                                <i className="bi bi-plus-circle me-2"></i>
                                Add Line
                            </button>
                        </div>

                        <div className="line-items-container">
                            <div className="line-items-table">
                                <div className="line-items-header">
                                    <div className="line-item-col col-particulars">
                                        Particulars
                                    </div>
                                    <div className="line-item-col col-uacs">
                                        UACS Code
                                    </div>
                                    <div className="line-item-col col-amount">
                                        Amount
                                    </div>
                                    <div className="line-item-col col-action"></div>
                                </div>
                                <div className="line-items-body">
                                    {lineItems.map((item) => (
                                        <div
                                            key={item.id}
                                            className="line-item-row"
                                        >
                                            <div className="line-item-col col-particulars">
                                                <input
                                                    type="text"
                                                    className="form-control form-control-sm"
                                                    placeholder="Enter particulars"
                                                    value={item.particulars}
                                                    onChange={(e) =>
                                                        handleLineItemChange(
                                                            item.id,
                                                            'particulars',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="line-item-col col-uacs">
                                                <input
                                                    type="text"
                                                    className="form-control form-control-sm"
                                                    placeholder="e.g., 5-02-03-10"
                                                    value={item.uacsCode}
                                                    onChange={(e) =>
                                                        handleLineItemChange(
                                                            item.id,
                                                            'uacsCode',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="line-item-col col-amount">
                                                <input
                                                    type="number"
                                                    className="form-control form-control-sm"
                                                    placeholder="0.00"
                                                    value={item.amount || ''}
                                                    onChange={(e) =>
                                                        handleLineItemChange(
                                                            item.id,
                                                            'amount',
                                                            parseFloat(
                                                                e.target.value,
                                                            ) || 0,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="line-item-col col-action">
                                                <button
                                                    type="button"
                                                    className="btn-remove-line"
                                                    onClick={() =>
                                                        removeLineItem(item.id)
                                                    }
                                                    disabled={
                                                        lineItems.length === 1
                                                    }
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="line-items-footer">
                                    <div className="total-label">
                                        Total Amount:
                                    </div>
                                    <div className="total-amount">
                                        ₱{' '}
                                        {totalAmount.toLocaleString('en-US', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="form-actions-footer">
                        <button
                            type="button"
                            className="btn btn-outline-primary"
                        >
                            <i className="bi bi-x-circle"></i>
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline-primary"
                        >
                            <i className="bi bi-file-earmark-plus"></i>
                            Save as Draft
                        </button>
                        <button type="button" className="btn btn-primary">
                            <i className="bi bi-check-circle"></i>
                            Submit
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default Content
