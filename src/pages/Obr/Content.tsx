import { useState, useEffect } from 'react'
import SearchableSelect from '../../components/SearchableSelect'
import SuccessModal from '../../components/SuccessModal'
import { parseUacsExcel, parseFundClusterExcel, parseProgramProjectExcel } from '../../utils/excelParser'
import type { UacsOption, FundClusterOption, ProgramProjectOption } from '../../utils/excelParser'
import { generateObrPdf } from '../../utils/obrPdfGenerator'
import uacsFile from '../../assets/List of Sub-Object Code - 20260208.xlsx'
import fundClusterFile from '../../assets/List of Fund Cluster - 20260208.xlsx'
import programProjectFile from '../../assets/List of Program_Project - 20260208.xlsx'

interface ObrLineItem {
    id: number
    particulars: string
    uacsCode: string
    description?: string
    quantity?: number
    amount: number
}

interface Department {
    dept_id: string
    dept_name: string
}

interface Fund {
    fund_id: number
    fund_name: string
    budget: number
}

interface BudgetAllocation {
    id: number
    fund_id: number
    dept_id: string
    fund_name: string
    dept_name: string
    allocated_amount: number
}

function Content() {
    const [departments, setDepartments] = useState<Department[]>([])
    const [funds, setFunds] = useState<Fund[]>([])
    const [selectedAllocation, setSelectedAllocation] = useState<BudgetAllocation | null>(null)
    const [uacsOptions, setUacsOptions] = useState<UacsOption[]>([])
    const [fundClusterOptions, setFundClusterOptions] = useState<FundClusterOption[]>([])
    const [programProjectOptions, setProgramProjectOptions] = useState<ProgramProjectOption[]>([])
    const [showModal, setShowModal] = useState(false)
    const [modalContent, setModalContent] = useState({ title: '', message: '' })

    const initialFormData = {
        obrNumber: '',
        date: new Date().toISOString().split('T')[0],
        fund_id: '',
        dept_id: '',
        budget_allocation_id: '',
        payee: '',
        fundClusterCode: '',
        address: '',
        particulars: '',
        mfoPayCode: '',
        purpose: '',
        procurementType: '',
    }

    const [formData, setFormData] = useState(initialFormData)

    useEffect(() => {
        fetchFunds()
        fetchDepartments()
        loadExcelData()
        fetchNextObrNumber()
    }, [])

    useEffect(() => {
        if (formData.fund_id && formData.dept_id) {
            findBudgetAllocation()
        }
    }, [formData.fund_id, formData.dept_id])

    const fetchNextObrNumber = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/obligations/next-obr-number')
            const data = await response.json()
            setFormData((prev) => ({ ...prev, obrNumber: data.obrNumber }))
        } catch (error) {
            console.error('Error fetching next OBR number:', error)
        }
    }

    const loadExcelData = async () => {
        const uacsData = await parseUacsExcel(uacsFile)
        const fundClusterData = await parseFundClusterExcel(fundClusterFile)
        const programProjectData = await parseProgramProjectExcel(programProjectFile)
        setUacsOptions(uacsData)
        setFundClusterOptions(fundClusterData)
        setProgramProjectOptions(programProjectData)
    }

    const fetchDepartments = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/departments')
            const data = await response.json()
            setDepartments(data)
        } catch (error) {
            console.error('Error fetching departments:', error)
        }
    }

    const fetchFunds = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/funds')
            const data = await response.json()
            setFunds(data)
        } catch (error) {
            console.error('Error fetching funds:', error)
        }
    }

    const findBudgetAllocation = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/budget-allocations')
            const data = await response.json()
            const allocation = data.find((alloc: BudgetAllocation) => alloc.fund_id.toString() === formData.fund_id && alloc.dept_id === formData.dept_id)
            if (allocation) {
                setFormData((prev) => ({ ...prev, budget_allocation_id: allocation.id.toString() }))
                setSelectedAllocation(allocation)
            } else {
                setFormData((prev) => ({ ...prev, budget_allocation_id: '' }))
                setSelectedAllocation(null)
            }
        } catch (error) {
            console.error('Error finding budget allocation:', error)
            setSelectedAllocation(null)
        }
    }

    const [lineItems, setLineItems] = useState<ObrLineItem[]>([{ id: 1, particulars: '', uacsCode: '', description: '', amount: 0 }])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleLineItemChange = (id: number, field: keyof ObrLineItem, value: string | number) => {
        if (field === 'uacsCode' && typeof value === 'string') {
            // Find the selected UACS option and auto-populate particulars with object code only
            const selectedUacs = uacsOptions.find((option) => option.value === value)
            if (selectedUacs) {
                setLineItems((prev) => prev.map((item) => (item.id === id ? { ...item, uacsCode: value, particulars: selectedUacs.objectCode } : item)))
                return
            }
        }
        setLineItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
    }

    const addLineItem = () => {
        const newId = Math.max(...lineItems.map((i) => i.id), 0) + 1
        setLineItems([...lineItems, { id: newId, particulars: '', uacsCode: '', description: '', amount: 0 }])
    }

    const removeLineItem = (id: number) => {
        if (lineItems.length > 1) {
            setLineItems(lineItems.filter((item) => item.id !== id))
        }
    }

    const totalAmount = lineItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
    const isBudgetExceeded = selectedAllocation ? totalAmount > selectedAllocation.allocated_amount : false
    const remainingBudget = selectedAllocation ? selectedAllocation.allocated_amount - totalAmount : 0

    const resetForm = () => {
        setFormData(initialFormData)
        setLineItems([{ id: 1, particulars: '', uacsCode: '', description: '', amount: 0 }])
        setSelectedAllocation(null)
        fetchNextObrNumber()
    }

    const handleGeneratePdf = () => {
        const selectedFund = funds.find((f) => f.fund_id === Number(formData.fund_id))
        const selectedDept = departments.find((d) => d.dept_id === formData.dept_id)

        const pdfData = {
            obrId: formData.obrNumber,
            date: formData.date,
            payee: formData.payee,
            address: formData.address,
            fundName: selectedFund?.fund_name || '',
            departmentName: selectedDept?.dept_name || '',
            fundClusterCode: formData.fundClusterCode,
            mfoPayCode: formData.mfoPayCode,
            procurementType: formData.procurementType,
            purpose: formData.purpose,
            lineItems: lineItems,
            totalAmount: totalAmount,
        }

        generateObrPdf(pdfData)
    }

    const handleSubmit = async () => {
        try {
            // Get logged in user from localStorage
            const userStr = localStorage.getItem('user')
            if (!userStr) {
                setModalContent({
                    title: 'Authentication Required',
                    message: 'Please login to submit obligation request',
                })
                setShowModal(true)
                return
            }
            const user = JSON.parse(userStr)

            const obligationData = {
                obrId: formData.obrNumber,
                deptId: formData.dept_id,
                budgetAllocationId: formData.budget_allocation_id,
                payee: formData.payee,
                fundClusterCode: formData.fundClusterCode,
                address: formData.address,
                mfoPapCode: formData.mfoPayCode,
                purpose: formData.purpose,
                totalAmount: totalAmount,
                procurementType: formData.procurementType,
                lineItems: lineItems,
                createdById: user.user_id,
            }

            const response = await fetch('http://localhost:3001/api/obligations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(obligationData),
            })

            const result = await response.json()

            if (result.success) {
                setModalContent({
                    title: 'Success',
                    message: 'Obligation request submitted successfully!',
                })
                setShowModal(true)
                resetForm()
            } else {
                setModalContent({
                    title: 'Error',
                    message: result.message || 'Failed to submit obligation request',
                })
                setShowModal(true)
            }
        } catch (error) {
            console.error('Error submitting obligation:', error)
            setModalContent({
                title: 'Error',
                message: 'An error occurred while submitting the obligation request',
            })
            setShowModal(true)
        }
    }

    return (
        <div className="page-surface p-4">
            <div className="obr-container p-4 shadow-main">
                <div className="obr-header">
                    <div>
                        <h5 className="obr-title text bold">Obligation Request</h5>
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
                            <div className="col-md-4">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-calendar3 me-2"></i>
                                        Date
                                    </label>
                                    <input type="date" name="date" className="form-control" value={formData.date} onChange={handleInputChange} />
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-wallet2 me-2"></i>
                                        Fund
                                    </label>
                                    <select name="fund_id" className="form-control" value={formData.fund_id} onChange={handleInputChange}>
                                        <option value="">Select Fund</option>
                                        {funds.map((fund) => (
                                            <option key={fund.fund_id} value={fund.fund_id}>
                                                {fund.fund_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-building me-2"></i>
                                        Department
                                    </label>
                                    <select name="dept_id" className="form-control" value={formData.dept_id} onChange={handleInputChange}>
                                        <option value="">Select Department</option>
                                        {departments.map((dept) => (
                                            <option key={dept.dept_id} value={dept.dept_id}>
                                                {dept.dept_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {selectedAllocation && (
                            <div className="alert alert-info budget-allocation-info mt-3">
                                <div className="row">
                                    <div className="col-md-6">
                                        <strong>
                                            <i className="bi bi-info-circle me-2"></i>Budget Allocation Details
                                        </strong>
                                        <div className="mt-2">
                                            <span className="text-muted">Fund:</span> <strong>{selectedAllocation.fund_name}</strong>
                                        </div>
                                    </div>
                                    <div className="col-md-6 text-end">
                                        <div className="mt-2">
                                            <span className="text-muted">Allocated Budget:</span>
                                            <h5 className="mb-0 allocated-amount">₱{(selectedAllocation.allocated_amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h5>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="row g-3">
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-person-badge me-2"></i>
                                        Payee
                                    </label>
                                    <input type="text" name="payee" className="form-control" placeholder="Enter payee name" value={formData.payee} onChange={handleInputChange} maxLength={50} />
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-coin me-2"></i>
                                        Fund Cluster Code
                                    </label>
                                    <SearchableSelect options={fundClusterOptions} value={formData.fundClusterCode} onChange={(value) => setFormData((prev) => ({ ...prev, fundClusterCode: value }))} placeholder="Select or search fund cluster code" />
                                </div>
                            </div>
                        </div>

                        <div className="form-group-modern">
                            <label className="form-label-modern">
                                <i className="bi bi-geo-alt me-2"></i>
                                Address
                            </label>
                            <input type="text" name="address" className="form-control" placeholder="Enter address" value={formData.address} onChange={handleInputChange} />
                        </div>
                    </div>

                    {/* Classification Section */}
                    <div className="form-section">
                        <h6 className="section-title">
                            <i className="bi bi-diagram-3 me-2"></i>
                            Classification & Details
                        </h6>

                        <div className="row g-3">
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-tag me-2"></i>
                                        MFO/PAP Code
                                    </label>
                                    <SearchableSelect options={programProjectOptions} value={formData.mfoPayCode} onChange={(value) => setFormData((prev) => ({ ...prev, mfoPayCode: value }))} placeholder="Select or search program/project code" />
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-cart me-2"></i>
                                        Procurement Type
                                    </label>
                                    <select name="procurementType" className="form-control" value={formData.procurementType} onChange={handleInputChange}>
                                        <option value="">Select Type</option>
                                        <option value="Goods">Goods</option>
                                        <option value="Services">Services</option>
                                        <option value="Infrastructure">Infrastructure</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="form-group-modern">
                            <label className="form-label-modern">
                                <i className="bi bi-text-left me-2"></i>
                                Purpose
                            </label>
                            <textarea name="purpose" className="form-control" rows={3} placeholder="Enter purpose of obligation" value={formData.purpose} onChange={handleInputChange}></textarea>
                        </div>
                    </div>

                    {/* Line Items Section */}
                    <div className="form-section">
                        <div className="section-header">
                            <h6 className="section-title">
                                <i className="bi bi-list-ul me-2"></i>
                                Particulars & Amounts
                            </h6>
                            <button type="button" className="btn btn-primary btn-sm" onClick={addLineItem}>
                                <i className="bi bi-plus-circle me-2"></i>
                                Add Line
                            </button>
                        </div>

                        <div className="line-items-container">
                            <div className="line-items-table">
                                <div className="line-items-header">
                                    <div className="line-item-col col-particulars">Particulars</div>
                                    <div className="line-item-col col-uacs">UACS Code</div>
                                    <div className="line-item-col col-description">Description</div>
                                    {formData.procurementType === 'Goods' && <div className="line-item-col col-quantity">Quantity</div>}
                                    <div className="line-item-col col-amount">Amount</div>
                                    <div className="line-item-col col-action"></div>
                                </div>
                                <div className="line-items-body">
                                    {lineItems.map((item) => (
                                        <div key={item.id} className="line-item-row">
                                            <div className="line-item-col col-particulars">
                                                <div className="particulars-display">{item.particulars || <span className="placeholder-text">Select UACS code first</span>}</div>
                                            </div>
                                            <div className="line-item-col col-uacs">
                                                <SearchableSelect options={uacsOptions} value={item.uacsCode} onChange={(value) => handleLineItemChange(item.id, 'uacsCode', value)} placeholder="Search UACS code" />
                                            </div>
                                            <div className="line-item-col col-description">
                                                <input type="text" className="form-control form-control-sm" placeholder="Enter description" value={item.description || ''} onChange={(e) => handleLineItemChange(item.id, 'description', e.target.value)} />
                                            </div>
                                            {formData.procurementType === 'Goods' && (
                                                <div className="line-item-col col-quantity">
                                                    <input type="number" className="form-control form-control-sm" placeholder="0" value={item.quantity || ''} onChange={(e) => handleLineItemChange(item.id, 'quantity', parseFloat(e.target.value) || 0)} min="0" />
                                                </div>
                                            )}
                                            <div className="line-item-col col-amount">
                                                <input type="number" className="form-control form-control-sm" placeholder="0.00" value={item.amount || ''} onChange={(e) => handleLineItemChange(item.id, 'amount', parseFloat(e.target.value) || 0)} />
                                            </div>
                                            <div className="line-item-col col-action">
                                                <button type="button" className="btn-remove-line" onClick={() => removeLineItem(item.id)} disabled={lineItems.length === 1}>
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {isBudgetExceeded && (
                                    <div className="alert alert-danger budget-exceeded-alert">
                                        <i className="bi bi-exclamation-triangle-fill me-2"></i>
                                        <strong>Budget Exceeded!</strong> The total amount (₱{totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}) exceeds the allocated budget (₱{selectedAllocation?.allocated_amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                                    </div>
                                )}
                                <div className="line-items-footer">
                                    <div className="total-label">
                                        Total Amount:
                                        {selectedAllocation && <div className={`remaining-budget ${isBudgetExceeded ? 'negative' : 'positive'}`}>Remaining: ₱{remainingBudget.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>}
                                    </div>
                                    <div className={`total-amount ${isBudgetExceeded ? 'exceeded' : ''}`}>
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
                        <button type="button" className="btn btn-outline-secondary" onClick={handleGeneratePdf}>
                            <i className="bi bi-file-earmark-pdf"></i>
                            Download PDF
                        </button>
                        <button type="button" className="btn btn-outline-primary">
                            <i className="bi bi-file-earmark-plus"></i>
                            Save as Draft
                        </button>
                        <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={isBudgetExceeded} title={isBudgetExceeded ? 'Total amount exceeds allocated budget' : ''}>
                            <i className="bi bi-check-circle"></i>
                            Submit
                        </button>
                    </div>
                </form>
            </div>

            <SuccessModal isOpen={showModal} onClose={() => setShowModal(false)} title={modalContent.title} message={modalContent.message} />
        </div>
    )
}

export default Content
