import React from 'react'

export interface ValidationSetting {
    id: number
    rule_key: string
    display_name: string
    rule_type: string
    is_enabled: boolean
    rule_value: number | null
    error_message: string
    description: string
}

interface ValidationSettingsModalProps {
    show: boolean
    onClose: () => void
    title: string
    subtitle?: string
    settings: ValidationSetting[]
    loading?: boolean
    savingId?: number | null
    onToggle: (setting: ValidationSetting) => void
    onUpdate: (id: number, field: string, value: string | number) => void
}

const ValidationSettingsModal: React.FC<ValidationSettingsModalProps> = ({ show, onClose, title, subtitle, settings, loading = false, savingId = null, onToggle, onUpdate }) => {
    if (!show) return null

    return (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 4001 }}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content border-0 shadow-lg overflow-hidden" style={{ borderRadius: '15px' }}>
                    <div
                        className="modal-header border-0 p-4"
                        style={{
                            background: 'linear-gradient(135deg, #6fab23 0%, #86bf00 100%)',
                            color: 'white',
                        }}
                    >
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-white bg-opacity-25 rounded-circle p-2 d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px' }}>
                                <i className="bi bi-shield-check fs-4"></i>
                            </div>
                            <div>
                                <h5 className="modal-title fw-bold mb-0">{title}</h5>
                                {subtitle && <p className="mb-0 opacity-75 small">{subtitle}</p>}
                            </div>
                        </div>
                        <button type="button" className="btn-close btn-close-white shadow-none" onClick={onClose}></button>
                    </div>

                    <div className="modal-body p-4 bg-light" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                        {loading ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-success" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                </div>
                                <p className="mt-2 text-muted mt-3 fw-medium">Retrieving configuration...</p>
                            </div>
                        ) : settings.length === 0 ? (
                            <div className="text-center py-5">
                                <i className="bi bi-gear-wide text-muted display-4"></i>
                                <p className="text-muted mt-3">No validation rules found for this module.</p>
                            </div>
                        ) : (
                            <div className="d-flex flex-column gap-3">
                                {settings.map((setting) => (
                                    <div key={setting.id} className={`bg-white p-4 rounded-4 transition-all ${setting.is_enabled ? 'shadow-main border-success border-2' : 'border border-light'}`} style={{ transition: 'all 0.3s ease' }}>
                                        <div className="d-flex justify-content-between align-items-center mb-0">
                                            <div className="pe-4">
                                                <div className="d-flex align-items-center gap-2 mb-1">
                                                    <h6 className="fw-bold mb-0 text-dark">{setting.display_name}</h6>
                                                    {setting.is_enabled && (
                                                        <span className="badge bg-success-subtle text-success border border-success-subtle py-1 rounded-pill" style={{ fontSize: '0.65rem' }}>
                                                            Active
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-muted small mb-0">{setting.description}</p>
                                            </div>
                                            <div className="form-check form-switch custom-switch-green">
                                                <input className="form-check-input ms-0" type="checkbox" style={{ transform: 'scale(1.3)', cursor: 'pointer' }} checked={setting.is_enabled} onChange={() => onToggle(setting)} disabled={savingId === setting.id} />
                                            </div>
                                        </div>

                                        {setting.is_enabled && (
                                            <div className="mt-4 pt-3 border-top" style={{ borderStyle: 'dashed !important' }}>
                                                <div className="row g-3">
                                                    <div className="col-12">
                                                        <label className="form-label small fw-bold text-uppercase text-muted mb-1" style={{ letterSpacing: '0.5px' }}>
                                                            Custom Error Message
                                                        </label>
                                                        <input type="text" className="form-control form-control-sm border-light-subtle bg-light-subtle" placeholder="Enter message to show user..." style={{ borderRadius: '8px', padding: '0.6rem 0.8rem' }} defaultValue={setting.error_message} onBlur={(e) => onUpdate(setting.id, 'error_message', e.target.value)} />
                                                    </div>
                                                    {setting.rule_type === 'limit' && (
                                                        <div className="col-md-5">
                                                            <label className="form-label small fw-bold text-uppercase text-muted mb-1" style={{ letterSpacing: '0.5px' }}>
                                                                Threshold Value
                                                            </label>
                                                            <div className="input-group input-group-sm">
                                                                <span className="input-group-text border-light-subtle bg-white">{setting.rule_key.includes('items') || setting.rule_key.includes('qty') ? 'QTY' : 'PHP'}</span>
                                                                <input type="number" className="form-control border-light-subtle bg-light-subtle" style={{ borderRadius: '0 8px 8px 0', padding: '0.6rem 0.8rem' }} defaultValue={setting.rule_value || 0} onBlur={(e) => onUpdate(setting.id, 'rule_value', parseFloat(e.target.value))} />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="modal-footer bg-white border-0 p-4 pt-0">
                        <button type="button" className="btn btn-outline-secondary w-100 rounded-3 fw-bold py-2" onClick={onClose} style={{ height: '45px' }}>
                            Return to Form
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                .bg-success-subtle { background-color: rgba(111, 171, 35, 0.1); }
                .text-success { color: #6fab23 !important; }
                .border-success-subtle { border-color: rgba(111, 171, 35, 0.2) !important; }
                .form-check-input:checked {
                    background-color: #6fab23;
                    border-color: #6fab23;
                }
                .transition-all:hover {
                    background-color: #fcfdfb !important;
                }
            `}</style>
        </div>
    )
}

export default ValidationSettingsModal
