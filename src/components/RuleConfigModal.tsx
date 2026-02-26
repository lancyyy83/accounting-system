import React from 'react'

interface ValidationSetting {
    id: number
    rule_key: string
    display_name: string
    rule_type: string
    is_enabled: boolean
    rule_value: number | null
    error_message: string
    description: string
}

interface RuleConfigModalProps {
    setting: ValidationSetting | null
    onClose: () => void
    onDone: (setting: ValidationSetting) => void
    onUpdate: (
        id: number,
        field: string,
        value: string | number
    ) => void
}

const RuleConfigModal: React.FC<RuleConfigModalProps> = ({
    setting,
    onClose,
    onDone,
    onUpdate,
}) => {
    if (!setting) return null

    return (
        <div
            className="modal fade show d-block"
            style={{
                backgroundColor: 'rgba(0,0,0,0.6)',
                zIndex: 5000,
            }}>
            <div className="modal-dialog modal-md modal-dialog-centered">
                <div
                    className="modal-content border-0 shadow"
                    style={{ borderRadius: '12px' }}
                >
                    <div className="modal-header">
                        <h6 className="fw-bold mb-0">
                            {setting.display_name}
                        </h6>
                        <button
                            className="btn-close"
                            onClick={onClose}
                        />
                    </div>

                    <div className="modal-body">

                        <div className="mb-3">
                            <label className="form-label small fw-bold text-muted">
                                Custom Error Message
                            </label>
                            <input
                                type="text"
                                className="form-control"
                                defaultValue={
                                    setting.error_message
                                }
                                onBlur={(e) =>
                                    onUpdate(
                                        setting.id,
                                        'error_message',
                                        e.target.value
                                    )
                                }
                            />
                        </div>

                        {setting.rule_type === 'limit' && (
                            <div className="mb-3">
                                <label className="form-label small fw-bold text-muted">
                                    Threshold Value
                                </label>

                                <div className="input-group">
                                    <span className="input-group-text">
                                        {setting.rule_key.includes(
                                            'qty'
                                        )
                                            ? 'QTY'
                                            : 'PHP'}
                                    </span>

                                    <input
                                        type="number"
                                        className="form-control"
                                        defaultValue={
                                            setting.rule_value || 0
                                        }
                                        onBlur={(e) =>
                                            onUpdate(
                                                setting.id,
                                                'rule_value',
                                                parseFloat(
                                                    e.target.value
                                                )
                                            )
                                        }
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="modal-footer">
                        <button
                            className="btn btn-primary w-100"
                            onClick={() => {
                                if (setting) {
                                    onDone(setting)
                                }
                            }}
                        >
                            Done
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default RuleConfigModal