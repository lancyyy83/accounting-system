import React, { useState } from 'react'
import RuleConfigModal from './RuleConfigModal'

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

const ValidationSettingsModal: React.FC<ValidationSettingsModalProps> = ({
    show,
    onClose,
    title,
    subtitle,
    settings,
    loading = false,
    savingId = null,
    onToggle,
    onUpdate,
}) => {
    const [configSetting, setConfigSetting] =
        useState<ValidationSetting | null>(null)

    if (!show) return null

    const handleToggle = (setting: ValidationSetting) => {
        if (!setting.is_enabled) {
            setConfigSetting(setting)
        } else {
            onToggle(setting)
        }
    }

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose()
        }
    }

    return (
        <>
            <div
                className="modal show d-block"
                style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
                onClick={handleBackdropClick}
            >
                <div
                    className="modal-dialog modal-dialog-centered"
                    style={{ maxWidth: '650px' }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="modal-content shadow-lg border-0">
                        <div className="modal-header modern-header">
                            <div>
                                <h5 className="modal-title fw-bold mb-0">
                                    {title}
                                </h5>
                                {subtitle && (
                                    <small className="opacity-75">
                                        {subtitle}
                                    </small>
                                )}
                            </div>
                            <button
                                type="button"
                                className="btn-close btn-close-white"
                                onClick={onClose}
                            />
                        </div>

                        <div className="modal-body p-4">
                            {loading ? (
                                <div className="text-center py-4">
                                    <div className="spinner-border text-success" />
                                </div>
                            ) : (
                                <div className="row g-4 mt-1">
                                    {settings.map((setting) => (
                                        <div key={setting.id} className="col-12">
                                            <div className="validation-card d-flex justify-content-between align-items-center">

                                                <div className="me-4">
                                                    <div className="fw-semibold mb-1">
                                                        {setting.display_name}
                                                    </div>
                                                    <div className="text-muted small">
                                                        {setting.description}
                                                    </div>
                                                </div>

                                                <div className="form-check form-switch m-0">
                                                    <input
                                                        className="form-check-input"
                                                        type="checkbox"
                                                        checked={setting.is_enabled}
                                                        disabled={savingId === setting.id}
                                                        onChange={() => handleToggle(setting)}
                                                    />
                                                </div>

                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="modal-footer border-0">
                            <button
                                type="button"
                                className="btn btn-outline-secondary px-4"
                                onClick={onClose}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <RuleConfigModal
                setting={configSetting}
                onClose={() => setConfigSetting(null)}
                onDone={(setting) => {
                    onToggle(setting)
                    setConfigSetting(null)
                }}
                onUpdate={onUpdate}
            />
        </>
    )
}

export default ValidationSettingsModal