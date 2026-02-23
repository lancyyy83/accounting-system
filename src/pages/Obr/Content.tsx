import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../../config/api'
import SearchableSelect from '../../components/SearchableSelect'
import SuccessModal from '../../components/SuccessModal'
import FailedModal from '../../components/FailedModal'
import { parseUacsExcel, parseFundClusterExcel, parseProgramProjectExcel } from '../../utils/excelParser'
import { parseRegionExcel } from '../../utils/excelParser'
import type { RegionOption } from '../../utils/excelParser'
import regionFile from '../../assets/List of Region - 20260219.xlsx'
import type { UacsOption, FundClusterOption, ProgramProjectOption } from '../../utils/excelParser'
import { generateObrPdf } from '../../utils/obrPdfGenerator'
import { getCurrentUserActionPermissions, getUserAccessLevel } from '../../config/routeAccess'
import uacsFile from '../../assets/List of Sub-Object Code - 20260208.xlsx'
import fundClusterFile from '../../assets/List of Fund Cluster - 20260208.xlsx'
import programProjectFile from '../../assets/List of Program_Project - 20260208.xlsx'
import ObrValidationModal from './ObrValidationModal'

interface ObrLineItem {
    id: number
    particulars: string
    uacsCode: string
    description?: string
    quantity?: number
    amount: number
    amountInput?: string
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

interface Branch {
    branch_id: string
    branch_name: string
    region: string
}

interface Vendor {
    vendor_id: number
    vendor_code: string
    company_name: string
    address: string
}

interface BudgetAllocation {
    id: number
    fund_id: number
    dept_id: string
    fund_name: string
    dept_name: string
    allocated_amount: number
}

interface BudgetUsage {
    remaining: number
}

function Content() {
    const permissions = getCurrentUserActionPermissions()
    const accessLevel = getUserAccessLevel()
    const canCreateObr = permissions?.obligationRequest?.canCreate ?? false
    const [regions, setRegions] = useState<RegionOption[]>([])
    const [selectedRegion, setSelectedRegion] = useState('')
    const [filteredBranches, setFilteredBranches] = useState<Branch[]>([])
    const [departments, setDepartments] = useState<Department[]>([])
    const [funds, setFunds] = useState<Fund[]>([])
    const [branches, setBranches] = useState<Branch[]>([])
    const [vendors, setVendors] = useState<Vendor[]>([])
    const [selectedBranchId, setSelectedBranchId] = useState('')
    const [selectedAllocation, setSelectedAllocation] = useState<BudgetAllocation | null>(null)
    const [budgetUsage, setBudgetUsage] = useState<BudgetUsage | null>(null)
    const [uacsOptions, setUacsOptions] = useState<UacsOption[]>([])
    const [fundClusterOptions, setFundClusterOptions] = useState<FundClusterOption[]>([])
    const [programProjectOptions, setProgramProjectOptions] = useState<ProgramProjectOption[]>([])
    const [showModal, setShowModal] = useState(false)
    const [modalContent, setModalContent] = useState({ title: '', message: '' })
    const [showFailedModal, setShowFailedModal] = useState(false)
    const [failedModalContent, setFailedModalContent] = useState({ title: '', message: '' })
    const [budgetWarning, setBudgetWarning] = useState('')
    const [lineItemErrors, setLineItemErrors] = useState<{ [key: number]: boolean }>({})
    const [showValidationModal, setShowValidationModal] = useState(false)
    const [validationSettings, setValidationSettings] = useState<any[]>([])
    const [signatories, setSignatories] = useState<{
        requestingHead?: string
        budgetOfficer?: string
        accountant?: string
    }>({})

    const formatCurrency = (value: number | string) => {
        return Number(value || 0).toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })
    }

    const formatNumber = (value: number | string) => {
        if (value === '' || value === null || value === undefined) return ''
        const num = typeof value === 'number'
            ? value
            : Number(value.toString().replace(/,/g, ''))
        if (isNaN(num)) return ''
        return num.toLocaleString('en-PH')
    }

    const parseNumber = (value: string) => {
        const parsed = Number(value.replace(/,/g, ''))
        return isNaN(parsed) ? 0 : parsed
    }

    const stripNonNumeric = (value: string) => {
        return value.replace(/[^0-9.]/g, '')
    }

    const formatWithCommas = (value: string) => {
        if (!value) return ''

        const endsWithDot = value.endsWith('.')
        const [intPart, decimalPart] = value.split('.')
        const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

        if (endsWithDot) return `${formattedInt}.`

        if (decimalPart !== undefined) {
            return `${formattedInt}.${decimalPart}`
        }

        return formattedInt
    }

    const initialFormData = {
        obrNumber: '',
        date: new Date().toISOString().split('T')[0],
        fund_id: '',
        dept_id: '',
        budget_allocation_id: '',
        vendor_id: '',
        payee: '',
        fundClusterCode: '',
        address: '',
        particulars: '',
        mfoPayCode: '',
        purpose: '',
        procurementType: '',
    }

    const [formData, setFormData] = useState(initialFormData)
    const [errors, setErrors] = useState<any>({})

    useEffect(() => {
        const loadRegions = async () => {
            const data = await parseRegionExcel(regionFile)
            setRegions(data)
        }

        loadRegions()
        fetchBranches()
        fetchDepartments()
        fetchVendors()
        loadExcelData()
        fetchNextObrNumber()
        fetchValidationSettings()
        fetchSignatories()
    }, [])

    useEffect(() => {
        if (selectedBranchId) {
            fetchFundsByBranch()
            setFormData((prev) => ({ ...prev, fund_id: '' }))
        } else {
            setFunds([])
            setFormData((prev) => ({ ...prev, fund_id: '' }))
        }
    }, [selectedBranchId])

    const fetchBranches = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/branches`)
            const data = await response.json()
            setBranches(data)
        } catch (error) {
            console.error('Error fetching branches:', error)
        }
    }

    useEffect(() => {
        if (!selectedRegion) {
            setFilteredBranches([])
            setSelectedBranchId('')
            return
        }

        const filtered = branches.filter(
            (b) => b.region === selectedRegion
        )

        setFilteredBranches(filtered)
        setSelectedBranchId('')
        setFunds([])
        setFormData(prev => ({ ...prev, fund_id: '' }))
    }, [selectedRegion, branches])

    const fetchVendors = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/vendors`)
            const data = await response.json()
            setVendors(data)
        } catch (error) {
            console.error('Error fetching vendors:', error)
        }
    }

    const fetchFundsByBranch = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/branches/${selectedBranchId}/funds`)
            const data = await response.json()
            setFunds(data)
        } catch (error) {
            console.error('Error fetching funds by branch:', error)
        }
    }

    const fetchSignatories = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/org-structure/members`)
            if (response.ok) {
                const members = await response.json()
                const sigs: any = {}
                members.forEach((m: any) => {
                    if (m.signatory_role === 'requesting_head') sigs.requestingHead = m.full_name
                    if (m.signatory_role === 'budget_officer') sigs.budgetOfficer = m.full_name
                    if (m.signatory_role === 'accountant') sigs.accountant = m.full_name
                })
                setSignatories(sigs)
            }
        } catch (error) {
            console.error('Error fetching signatories:', error)
        }
    }

    const fetchValidationSettings = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/obr-validation`)
            const data = await response.json()
            setValidationSettings(data)
        } catch (error) {
            console.error('Error fetching validation settings:', error)
        }
    }

    useEffect(() => {
        // Fetch departments filtered by selected fund
        if (formData.fund_id) {
            fetchDepartmentsByFund()
        } else {
            setDepartments([])
            setFormData((prev) => ({ ...prev, dept_id: '' }))
        }
    }, [formData.fund_id])

    useEffect(() => {
        if (formData.fund_id && formData.dept_id) {
            findBudgetAllocation()
            fetchBudgetUsage()
        }
    }, [formData.fund_id, formData.dept_id])

    const fetchNextObrNumber = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/obligations/next-obr-number`)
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
            const response = await fetch(`${API_BASE_URL}/departments`)
            const data = await response.json()
            setDepartments(data)
        } catch (error) {
            console.error('Error fetching departments:', error)
        }
    }

    const fetchDepartmentsByFund = async () => {
        try {
            const params = new URLSearchParams()
            params.append('fundId', formData.fund_id)

            const url = `${API_BASE_URL}/budget-monitoring/departments-by-fund?${params}`
            const response = await fetch(url)
            const data = await response.json()
            setDepartments(data)
        } catch (error) {
            console.error('Error fetching departments by fund:', error)
        }
    }

    const fetchBudgetUsage = async () => {
        try {
            const params = new URLSearchParams()
            params.append('fundId', formData.fund_id)
            params.append('deptId', formData.dept_id)

            const response = await fetch(`${API_BASE_URL}/obligations/budget-usage?${params}`)
            const data = await response.json()
            setBudgetUsage(data)
        } catch (error) {
            console.error('Error fetching budget usage:', error)
            setBudgetUsage(null)
        }
    }

    const findBudgetAllocation = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/budget-allocations`)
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

    const [lineItems, setLineItems] = useState<ObrLineItem[]>([{ id: 1, particulars: '', uacsCode: '', description: '', amount: 0, amountInput: '' }])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target

        setFormData((prev) => ({ ...prev, [name]: value }))

        if (errors[name]) {
            setErrors((prev: any) => {
                const updated = { ...prev }
                delete updated[name]
                return updated
            })
        }
    }

    const handleVendorChange = (vendorId: string) => {
        const selectedVendor = vendors.find((v) => v.vendor_id.toString() === vendorId)
        if (selectedVendor) {
            setFormData((prev) => ({
                ...prev,
                vendor_id: vendorId,
                payee: selectedVendor.company_name,
                address: selectedVendor.address,
            }))
        } else {
            setFormData((prev) => ({
                ...prev,
                vendor_id: '',
            }))
        }

        if (errors.vendor_id) {
            setErrors((prev: any) => {
                const updated = { ...prev }
                delete updated.vendor_id
                return updated
            })
        }
    }

    const handleLineItemChange = (id: number, field: keyof ObrLineItem, value: string | number) => {
        if (field === 'uacsCode' && typeof value === 'string') {
            // Find the selected UACS option and auto-populate particulars with object code only
            const selectedUacs = uacsOptions.find((option) => option.value === value)
            if (selectedUacs) {
                setLineItems((prev) => prev.map((item) => (item.id === id ? { ...item, uacsCode: value, particulars: selectedUacs.objectCode } : item)))

                if (lineItemErrors[id]) {
                    setLineItemErrors((prev) => {
                        const updated = { ...prev }
                        delete updated[id]
                        return updated
                    })
                }
                return
            }
        }
        setLineItems((prev) => prev.map((item) => (item.id === id ? { ...item, amountInput: item.amountInput ?? '', [field]: value, } : item)))
    }

    const addLineItem = () => {
        const newId = Math.max(...lineItems.map((i) => i.id), 0) + 1
        setLineItems([...lineItems, { id: newId, particulars: '', uacsCode: '', description: '', amount: 0, amountInput: '' }])
    }

    const removeLineItem = (id: number) => {
        if (lineItems.length > 1) {
            setLineItems(lineItems.filter((item) => item.id !== id))
        }
    }

    const isRuleEnabled = (ruleKey: string, defaultValue = false) => {
        const rule = validationSettings.find((s) => s.rule_key === ruleKey)
        return rule ? rule.is_enabled : defaultValue
    }

    const getRuleMessage = (ruleKey: string, fallback: string) => {
        const rule = validationSettings.find((s) => s.rule_key === ruleKey)
        return rule?.is_enabled && rule.error_message ? rule.error_message : fallback
    }

    const getRuleValue = (ruleKey: string, defaultValue: number): number => {
        const rule = validationSettings.find((s) => s.rule_key === ruleKey)
        return rule && rule.rule_value !== null ? Number(rule.rule_value) : defaultValue
    }

    const totalAmount = lineItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
    const baseRemainingBudget = budgetUsage ? budgetUsage.remaining : selectedAllocation?.allocated_amount || 0
    const budgetTolerance = getRuleValue('budget_sufficiency', 0)
    const isBudgetExceeded = selectedAllocation ? totalAmount > baseRemainingBudget + budgetTolerance : false
    const remainingBudget = selectedAllocation ? baseRemainingBudget - totalAmount : 0

    useEffect(() => {
        if (!isBudgetExceeded && budgetWarning) {
            setBudgetWarning('')
        }
    }, [isBudgetExceeded, budgetWarning])

    const resetForm = () => {
        setFormData(initialFormData)
        setSelectedBranchId('')
        setLineItems([{ id: 1, particulars: '', uacsCode: '', description: '', amount: 0 }])
        setSelectedAllocation(null)
        fetchNextObrNumber()
    }

    const handleGeneratePdf = () => {
        const selectedFund = funds.find((f) => f.fund_id === Number(formData.fund_id))
        const selectedDept = departments.find((d) => d.dept_id === formData.dept_id)
        const selectedBranch = branches.find((b) => b.branch_id === selectedBranchId)

        const pdfData = {
            obrId: formData.obrNumber,
            date: formData.date,
            regionName: selectedRegion || '',
            payee: formData.payee,
            address: formData.address,
            fundName: selectedFund?.fund_name || '',
            branchName: selectedBranch?.branch_name || '',
            departmentName: selectedDept?.dept_name || '',
            fundClusterCode: formData.fundClusterCode,
            mfoPayCode: formData.mfoPayCode,
            procurementType: formData.procurementType,
            purpose: formData.purpose,
            lineItems: lineItems,
            totalAmount: totalAmount,
            signatories: signatories,
        }

        generateObrPdf(pdfData)
    }

    const handleSubmit = async () => {
        const newErrors: any = {}

        // List of basic fields and their corresponding validation rule keys
        const fieldRules = [
            { key: 'date_required', field: 'date', name: 'Date', defaultMsg: 'Date is required.' },
            { key: 'region_required', field: 'region', name: 'Region', defaultMsg: 'Region selection is required.' },
            { key: 'branch_required', field: 'branch', name: 'Branch', defaultMsg: 'Branch selection is required.' },
            { key: 'fund_required', field: 'fund_id', name: 'Fund', defaultMsg: 'Fund selection is required.' },
            { key: 'dept_required', field: 'dept_id', name: 'Department', defaultMsg: 'Department selection is required.' },
            { key: 'vendor_required', field: 'vendor_id', name: 'Vendor', defaultMsg: 'Vendor selection is required.' },
            { key: 'payee_required', field: 'payee', name: 'Payee', defaultMsg: 'Please enter a Payee name before submitting.' },
            { key: 'cluster_required', field: 'fundClusterCode', name: 'Fund Cluster Code', defaultMsg: 'Fund Cluster Code is required.' },
            { key: 'address_required', field: 'address', name: 'Address', defaultMsg: 'Address is required.' },
            { key: 'mfo_required', field: 'mfoPayCode', name: 'MFO/PAP Code', defaultMsg: 'MFO/PAP Code is required.' },
            { key: 'procurement_required', field: 'procurementType', name: 'Procurement Type', defaultMsg: 'Procurement Type is required.' },
            { key: 'purpose_required', field: 'purpose', name: 'Purpose', defaultMsg: 'Purpose is required.' },
        ]

        for (const rule of fieldRules) {
            const isFieldEmpty =
                rule.field === 'region'
                    ? !selectedRegion
                    : rule.field === 'branch'
                        ? !selectedBranchId
                        : !formData[rule.field as keyof typeof formData]
            const isMandatory = isRuleEnabled(rule.key, true)

            if (isMandatory && isFieldEmpty) {
                setFailedModalContent({
                    title: 'Validation Error',
                    message: getRuleMessage(rule.key, rule.defaultMsg),
                })
                setShowFailedModal(true)
                setErrors((prev: any) => ({ ...prev, [rule.field === 'region' ? 'region' : rule.field === 'branch' ? 'branch' : rule.field]: true, }))
                return
            }
        }

        setErrors(newErrors)

        const newLineErrors: { [key: number]: boolean } = {}

        // Check min_items rule
        if (isRuleEnabled('min_items')) {
            const minRequired = getRuleValue('min_items', 1)
            const validItemsCount = lineItems.filter((item) => item.uacsCode && item.amount > 0).length

            if (validItemsCount < minRequired) {
                setFailedModalContent({
                    title: 'Validation Error',
                    message: getRuleMessage('min_items', `The OBR must contain at least ${minRequired} valid line item(s).`),
                })
                setShowFailedModal(true)
                return
            }
        }

        // Check duplicate_uacs rule
        if (isRuleEnabled('duplicate_uacs')) {
            const uacsCodes = lineItems.map((item) => item.uacsCode).filter((code) => code !== '')
            const uniqueUacs = new Set(uacsCodes)
            if (uniqueUacs.size !== uacsCodes.length) {
                setFailedModalContent({
                    title: 'Validation Error',
                    message: getRuleMessage('duplicate_uacs', 'Duplicate UACS codes detected. Please consolidate repeated accounts into one line.'),
                })
                setShowFailedModal(true)
                return
            }
        }

        lineItems.forEach((item) => {
            let uacsInvalid = false
            if (isRuleEnabled('uacs_required')) {
                uacsInvalid = !item.uacsCode
            }

            const baseInvalid = uacsInvalid || !item.description || !item.amount || item.amount <= 0
            const goodsInvalid = formData.procurementType === 'Goods' && (!item.quantity || item.quantity <= 0)

            if (baseInvalid || goodsInvalid) {
                newLineErrors[item.id] = true
            }
        })

        // Check if the error is specifically a UACS requirement and show custom message
        if (isRuleEnabled('uacs_required') && lineItems.some((item) => !item.uacsCode)) {
            setFailedModalContent({
                title: 'Validation Error',
                message: getRuleMessage('uacs_required', 'One or more line items are missing a UACS code.'),
            })
            setShowFailedModal(true)
            setLineItemErrors(newLineErrors)
            return
        }

        setLineItemErrors(newLineErrors)

        if (Object.keys(newLineErrors).length > 0) {
            setFailedModalContent({
                title: 'Incomplete Budget Entry',
                message: 'Please complete all budget entries before submitting.',
            })
            setShowFailedModal(true)
            return
        }

        // Apply Data Validation Rules
        if (isRuleEnabled('budget_sufficiency') && isBudgetExceeded) {
            setFailedModalContent({
                title: 'Budget Validation',
                message: getRuleMessage('budget_sufficiency', 'Total amount exceeds the remaining allocation.'),
            })
            setShowFailedModal(true)
            return
        }

        try {
            const userStr = localStorage.getItem('user')
            if (!userStr) {
                setFailedModalContent({
                    title: 'Authentication Required',
                    message: 'Please login to submit obligation request',
                })
                setShowFailedModal(true)
                return
            }

            const user = JSON.parse(userStr)

            const obligationData = {
                obrId: formData.obrNumber,
                deptId: formData.dept_id,
                budgetAllocationId: formData.budget_allocation_id,
                vendorId: formData.vendor_id,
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

            const response = await fetch(`${API_BASE_URL}/obligations`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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
                setFailedModalContent({
                    title: 'Submission Failed',
                    message: result.message || 'Failed to submit obligation request',
                })
                setShowFailedModal(true)
            }
        } catch (error) {
            console.error('Error submitting obligation:', error)
            setFailedModalContent({
                title: 'System Error',
                message: 'An error occurred while submitting the obligation request',
            })
            setShowFailedModal(true)
        }
    }

    return (
        <div className="page-surface p-4">
            <div className="obr-container p-4 shadow-main">
                <div className="obr-header">
                    <div>
                        <div className="d-flex align-items-center gap-3">
                            <h5 className="obr-title text bold mb-0">Obligation Request</h5>
                        </div>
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
                            {/* Date */}
                            <div className="col-md-3">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-calendar3 me-2"></i>
                                        Date {isRuleEnabled('date_required', true) && <span className="required-asterisk">*</span>}
                                    </label>
                                    <input
                                        type="date"
                                        name="date"
                                        className={`form-control ${errors.date ? 'is-invalid' : ''}`}
                                        value={formData.date}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>

                            {/* Region */}
                            <div className="col-md-3">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-globe me-2"></i>
                                        Region <span className="required-asterisk">*</span>
                                    </label>
                                    <select
                                        className={`form-control ${errors.region ? 'is-invalid border border-danger' : ''}`}
                                        value={selectedRegion}
                                        onChange={(e) => {
                                            setSelectedRegion(e.target.value)
                                            if (errors.region) {
                                                setErrors((prev: any) => {
                                                    const updated = { ...prev }
                                                    delete updated.region
                                                    return updated
                                                })
                                            }
                                        }}
                                    >
                                        <option value="">Select Region</option>
                                        {regions.map((reg, i) => (
                                            <option key={i} value={`${reg.name} (${reg.uacs})`}>
                                                {reg.name} ({reg.uacs})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Branch */}
                            <div className="col-md-3">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-geo me-2"></i>
                                        Branch <span className="required-asterisk">*</span>
                                    </label>
                                    <select
                                        className={`form-control ${errors.branch ? 'is-invalid border border-danger' : ''}`}
                                        value={selectedBranchId}
                                        onChange={(e) => {
                                            setSelectedBranchId(e.target.value)
                                            if (errors.branch) {
                                                setErrors((prev: any) => {
                                                    const updated = { ...prev }
                                                    delete updated.branch
                                                    return updated
                                                })
                                            }
                                        }}
                                        disabled={!selectedRegion}
                                    >
                                        <option value="">Select Branch</option>
                                        {filteredBranches.map(branch => (
                                            <option key={branch.branch_id} value={branch.branch_id}>
                                                {branch.branch_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Fund */}
                            <div className="col-md-3">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-wallet2 me-2"></i>
                                        Fund {isRuleEnabled('fund_required', true) && <span className="required-asterisk">*</span>}
                                    </label>
                                    <select
                                        name="fund_id"
                                        className={`form-control ${errors.fund_id ? 'is-invalid border border-danger' : ''}`}
                                        value={formData.fund_id}
                                        onChange={handleInputChange}
                                        disabled={!selectedBranchId}
                                    >
                                        <option value="">Select Fund</option>
                                        {funds.map(fund => (
                                            <option key={fund.fund_id} value={fund.fund_id}>
                                                {fund.fund_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="row g-3 mt-2">
                            {/* Department */}
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-building me-2"></i>
                                        Department {isRuleEnabled('dept_required', true) && <span className="required-asterisk">*</span>}
                                    </label>
                                    <select
                                        name="dept_id"
                                        className={`form-control ${errors.dept_id ? 'is-invalid border border-danger' : ''}`}
                                        value={formData.dept_id}
                                        onChange={handleInputChange}
                                        disabled={!formData.fund_id}
                                    >
                                        <option value="">Select Department</option>
                                        {departments.map((dept) => (
                                            <option key={dept.dept_id} value={dept.dept_id}>
                                                {dept.dept_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Vendor */}
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-shop me-2"></i>
                                        Vendor {isRuleEnabled('vendor_required', true) && <span className="required-asterisk">*</span>}
                                    </label>
                                    <select
                                        name="vendor_id"
                                        className={`form-control ${errors.vendor_id ? 'is-invalid border border-danger' : ''}`}
                                        value={formData.vendor_id}
                                        onChange={(e) => handleVendorChange(e.target.value)}
                                    >
                                        <option value="">Select Vendor</option>
                                        {vendors.map((vendor) => (
                                            <option key={vendor.vendor_id} value={vendor.vendor_id}>
                                                {vendor.company_name} ({vendor.vendor_code})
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
                                            <h5 className="mb-0 allocated-amount"> ₱{formatCurrency(selectedAllocation.allocated_amount)} </h5>
                                            <div className="mt-1">
                                                <span className="text-muted">Remaining Budget:</span>
                                                <span className="fw-semibold ms-2">₱{formatCurrency(remainingBudget)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="row g-3 mt-1">
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-person-badge me-2"></i>
                                        Payee {isRuleEnabled('payee_required', true) && <span className="required-asterisk">*</span>}
                                    </label>
                                    <input type="text" name="payee" className={`form-control ${errors.payee ? 'is-invalid border border-danger' : ''}`} placeholder="Enter payee name" value={formData.payee} onChange={handleInputChange} required maxLength={50} />
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-coin me-2"></i>
                                        Fund Cluster Code {isRuleEnabled('cluster_required', true) && <span className="required-asterisk">*</span>}
                                    </label>
                                    <select name="fundClusterCode" className={`form-control ${errors.fundClusterCode ? 'is-invalid border border-danger' : ''}`} value={formData.fundClusterCode} onChange={handleInputChange} required>
                                        <option value="">Select Fund Cluster Code</option>
                                        {fundClusterOptions.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="form-group-modern">
                            <label className="form-label-modern">
                                <i className="bi bi-geo-alt me-2"></i>
                                Address {isRuleEnabled('address_required', true) && <span className="required-asterisk">*</span>}
                            </label>
                            <input type="text" name="address" className={`form-control ${errors.address ? 'is-invalid border border-danger' : ''}`} placeholder="Enter address" value={formData.address} onChange={handleInputChange} required />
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
                                        MFO/PAP Code {isRuleEnabled('mfo_required', true) && <span className="required-asterisk">*</span>}
                                    </label>
                                    <select name="mfoPayCode" className={`form-control ${errors.mfoPayCode ? 'is-invalid border border-danger' : ''}`} value={formData.mfoPayCode} onChange={handleInputChange} required>
                                        <option value="">Select MFO/PAP Code</option>
                                        {programProjectOptions.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="form-group-modern">
                                    <label className="form-label-modern">
                                        <i className="bi bi-cart me-2"></i>
                                        Procurement Type {isRuleEnabled('procurement_required', true) && <span className="required-asterisk">*</span>}
                                    </label>
                                    <select name="procurementType" className={`form-control ${errors.procurementType ? 'is-invalid border border-danger' : ''}`} value={formData.procurementType} onChange={handleInputChange} required>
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
                                Purpose {isRuleEnabled('purpose_required', true) && <span className="required-asterisk">*</span>}
                            </label>
                            <textarea name="purpose" className={`form-control ${errors.purpose ? 'is-invalid border border-danger' : ''}`} rows={3} placeholder="Enter purpose of obligation" value={formData.purpose} onChange={handleInputChange} required></textarea>
                        </div>
                    </div>

                    {/* Line Items Section */}
                    <div className="form-section">
                        <div className="section-header">
                            <h6 className="section-title">
                                <i className="bi bi-list-ul me-2"></i>
                                Particulars & Amounts
                            </h6>
                            <button type="button" className="btn btn-primary btn-sm" onClick={addLineItem} disabled={!formData.procurementType} title={!formData.procurementType ? 'Select procurement type first' : ''}>
                                <i className="bi bi-plus-circle me-2"></i>
                                Add Line
                            </button>
                        </div>

                        <div className="line-items-container">
                            <div className="line-items-cards">
                                {lineItems.map((item, index) => (
                                    <div key={item.id} className={`line-item-card  ${lineItemErrors[item.id] ? 'line-item-error' : ''}  ${!formData.procurementType ? 'line-item-disabled' : ''}`}>
                                        <div className="card-header">
                                            <div className="card-title">
                                                <i className="bi bi-receipt"></i>
                                                Budget Entry #{index + 1}
                                                {item.uacsCode && <span className="uacs-badge">{item.uacsCode}</span>}
                                            </div>
                                        </div>

                                        <div className="card-body">
                                            {/* Particulars */}
                                            <div className="form-group-modern">
                                                <label className="form-label-modern">Particulars</label>
                                                <div className="particulars-display">{item.particulars || <span className="placeholder-text">Select UACS code first</span>}</div>
                                            </div>

                                            {/* UACS */}
                                            <div className="form-group-modern">
                                                <label className="form-label-modern">UACS Code {isRuleEnabled('uacs_required') && <span className="required-asterisk">*</span>}</label>
                                                <SearchableSelect options={uacsOptions} value={item.uacsCode} onChange={(value) => handleLineItemChange(item.id, 'uacsCode', value)} placeholder="Search UACS code..." isDisabled={!formData.procurementType} />
                                            </div>

                                            {/* Quantity */}
                                            <div className="row g-2">
                                                {formData.procurementType === 'Goods' && (
                                                    <div className="col-6">
                                                        <div className="form-group-modern">
                                                            <label className="form-label-modern">Quantity</label>
                                                            <input type="text" inputMode="numeric" className="form-control form-control-sm" placeholder="0" value={formatNumber(item.quantity ?? '')} onChange={(e) => handleLineItemChange(item.id, 'quantity', parseNumber(e.target.value))} />
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="col-6">
                                                    <div className="form-group-modern">
                                                        <label className="form-label-modern">Amount</label>
                                                        <input type="text" inputMode="decimal" className="form-control form-control-sm" placeholder="0.00" value={item.amountInput ?? ''} onChange={(e) => {
                                                            const raw = stripNonNumeric(e.target.value)

                                                            if ((raw.match(/\./g) || []).length > 1) return

                                                            const formatted = formatWithCommas(raw)

                                                            handleLineItemChange(item.id, 'amountInput', formatted)
                                                            handleLineItemChange(
                                                                item.id,
                                                                'amount',
                                                                raw === '' || raw === '.'
                                                                    ? 0
                                                                    : Number(raw))
                                                        }}

                                                            onBlur={() => { handleLineItemChange(item.id, 'amountInput', formatCurrency(item.amount)) }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Description */}
                                            <div className="form-group-modern description-field">
                                                <label className="form-label-modern">Description</label>
                                                <textarea className="form-control" disabled={!formData.procurementType} placeholder="Enter detailed description..." value={item.description || ''} onChange={(e) => handleLineItemChange(item.id, 'description', e.target.value)} required />
                                            </div>

                                            <button type="button" className="btn-remove-line" onClick={() => removeLineItem(item.id)} disabled={lineItems.length === 1}>
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="mt-3 d-flex justify-content-end gap-4">
                            <div className="text-end">
                                <div className="text-muted">Total Amount</div>
                                <div className={`fw-semibold ${isBudgetExceeded ? 'text-danger' : ''}`}>₱{formatCurrency(totalAmount)}</div>
                            </div>
                            <div className="text-end">
                                <div className="text-muted">Remaining Budget</div>
                                <div className={`fw-semibold ${isBudgetExceeded ? 'text-danger' : ''}`}>₱{formatCurrency(remainingBudget)}</div>
                            </div>
                        </div>
                        {isBudgetExceeded && <div className="mt-2 text-end text-danger fw-semibold">{getRuleMessage('budget_sufficiency', 'Total amount exceeds the remaining allocation.')}</div>}
                        {budgetWarning && <div className="mt-2 text-end text-danger fw-semibold">{budgetWarning}</div>}
                    </div>

                    {/* Form Actions */}
                    <div className="form-actions-footer">
                        {accessLevel === 0 && (
                            <button type="button" className="btn btn-outline-primary" onClick={() => setShowValidationModal(true)}>
                                <i className="bi bi-shield-lock"></i>
                                Edit Data Validation
                            </button>
                        )}
                        <button type="button" className="btn btn-outline-primary" onClick={handleGeneratePdf}>
                            <i className="bi bi-file-earmark-pdf"></i>
                            Download PDF
                        </button>
                        <button type="button" className="btn btn-outline-primary">
                            <i className="bi bi-file-earmark-plus"></i>
                            Save as Draft
                        </button>
                        <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={isBudgetExceeded || !canCreateObr} title={isBudgetExceeded ? 'Total amount exceeds remaining allocation' : !canCreateObr ? 'Access restricted' : ''}>
                            <i className="bi bi-check-circle"></i>
                            Submit
                        </button>
                    </div>
                </form>
            </div>
            <SuccessModal isOpen={showModal} onClose={() => setShowModal(false)} title={modalContent.title} message={modalContent.message} />
            <FailedModal isOpen={showFailedModal} onClose={() => setShowFailedModal(false)} title={failedModalContent.title} message={failedModalContent.message} />
            <ObrValidationModal show={showValidationModal} onClose={() => setShowValidationModal(false)} />{' '}
        </div>
    )
}

export default Content
