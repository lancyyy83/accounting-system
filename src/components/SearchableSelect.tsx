import Select from 'react-select'
import type { StylesConfig } from 'react-select'

interface Option {
    label: string
    value: string
}

interface SearchableSelectProps {
    options: Option[]
    value: string
    onChange: (value: string) => void
    placeholder?: string
    isDisabled?: boolean
}

const customStyles: StylesConfig<Option, false> = {
    control: (provided, state) => ({
        ...provided,
        minHeight: '42px',
        borderColor: state.isFocused ? 'rgba(13, 110, 253, 0.5)' : 'rgba(0, 0, 0, 0.3)',
        borderWidth: '2px',
        boxShadow: state.isFocused ? '0 0 0 0.2rem rgba(13, 110, 253, 0.15)' : 'none',
        '&:hover': {
            borderColor: 'rgba(13, 110, 253, 0.5)',
        },
        backgroundColor: '#ffffff',
        fontSize: '0.95rem',
    }),
    option: (provided, state) => ({
        ...provided,
        backgroundColor: state.isSelected ? '#0d6efd' : state.isFocused ? 'rgba(13, 110, 253, 0.1)' : 'white',
        color: state.isSelected ? 'white' : '#333',
        padding: '10px 12px',
        cursor: 'pointer',
        fontSize: '0.9rem',
        '&:active': {
            backgroundColor: 'rgba(13, 110, 253, 0.2)',
        },
    }),
    menu: (provided) => ({
        ...provided,
        zIndex: 9999,
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        borderRadius: '8px',
    }),
    menuList: (provided) => ({
        ...provided,
        maxHeight: '300px',
        padding: '4px',
    }),
    placeholder: (provided) => ({
        ...provided,
        color: '#999',
        fontSize: '0.9rem',
    }),
    singleValue: (provided) => ({
        ...provided,
        color: '#333',
        fontWeight: 500,
    }),
    input: (provided) => ({
        ...provided,
        color: '#333',
    }),
}

function SearchableSelect({ options, value, onChange, placeholder, isDisabled }: SearchableSelectProps) {
    const selectedOption = options.find((opt) => opt.value === value) || null

    return <Select options={options} value={selectedOption} onChange={(option) => onChange(option?.value || '')} placeholder={placeholder} isDisabled={isDisabled} styles={customStyles} isSearchable={true} isClearable={true} noOptionsMessage={() => 'No options found'} />
}

export default SearchableSelect
