import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../../config/api'
import ValidationSettingsModal from '../../components/ValidationSettingsModal'
import type { ValidationSetting } from '../../components/ValidationSettingsModal'

interface ObrValidationModalProps {
    show: boolean
    onClose: () => void
}

function ObrValidationModal({ show, onClose }: ObrValidationModalProps) {
    const [settings, setSettings] = useState<ValidationSetting[]>([])
    const [loading, setLoading] = useState(false)
    const [savingId, setSavingId] = useState<number | null>(null)
    const [hasChanges, setHasChanges] = useState(false)

    useEffect(() => {
        if (show) {
            fetchSettings()
            setHasChanges(false)
        }
    }, [show])

    const handleClose = () => {
        if (hasChanges) {
            window.location.reload()
        } else {
            onClose()
        }
    }

    const fetchSettings = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/obr-validation`)
            const data = await response.json()
            setSettings(data)
        } catch (error) {
            console.error('Error fetching validation settings:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleToggle = async (setting: ValidationSetting) => {
        setSavingId(setting.id)
        try {
            const response = await fetch(`${API_BASE_URL}/obr-validation/${setting.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    is_enabled: !setting.is_enabled,
                    rule_value: setting.rule_value,
                    error_message: setting.error_message,
                }),
            })
            const updated = await response.json()
            setSettings(settings.map((s) => (s.id === updated.id ? updated : s)))
            setHasChanges(true)
        } catch (error) {
            console.error('Error updating setting:', error)
        } finally {
            setSavingId(null)
        }
    }

    const handleUpdateText = async (id: number, field: string, value: string | number) => {
        const setting = settings.find((s) => s.id === id)
        if (!setting) return

        try {
            await fetch(`${API_BASE_URL}/obr-validation/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...setting,
                    [field]: value,
                }),
            })
            setHasChanges(true)
        } catch (error) {
            console.error('Error updating setting text:', error)
            fetchSettings()
        }
    }

    return <ValidationSettingsModal show={show} onClose={handleClose} title="OBR Data Validation Settings" subtitle="Configure mandatory constraints for the Obligation Request form." settings={settings} loading={loading} savingId={savingId} onToggle={handleToggle} onUpdate={handleUpdateText} />
}

export default ObrValidationModal
