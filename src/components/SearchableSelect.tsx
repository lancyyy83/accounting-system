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
        minHeight: '46px',
        borderRadius: '10px',
        borderWidth: '2px',

        borderColor: state.isFocused
            ? 'rgba(34, 139, 34, 1)'
            : 'rgba(108, 117, 125, 0.3)',

        backgroundColor: state.isFocused
            ? 'rgba(34, 139, 34, 0.03)'
            : '#ffffff',

        boxShadow: state.isFocused
            ? '0 0 0 4px rgba(34, 139, 34, 0.12)'
            : 'none',

        paddingLeft: '4px',
        fontSize: '0.95rem',
        fontWeight: 500,
        transition: 'all .3s ease',

        '&:hover': {
            borderColor: 'rgba(34, 139, 34, 0.8)',
        },
    }),

    valueContainer: (provided) => ({
        ...provided,
        padding: '8px 12px',
    }),

    placeholder: (provided) => ({
        ...provided,
        color: 'rgba(108, 117, 125, 0.6)',
        fontWeight: 500,
    }),

    singleValue: (provided) => ({
        ...provided,
        color: '#212529',
        fontWeight: 500,
    }),

    input: (provided) => ({
        ...provided,
        color: '#212529',
    }),

    dropdownIndicator: (provided, state) => ({
        ...provided,
        color: state.isFocused ? '#228B22' : '#6c757d',
        '&:hover': {
            color: '#228B22',
        },
    }),

    indicatorSeparator: () => ({
        display: 'none',
    }),

    menu: (provided) => ({
        ...provided,
        marginTop: '6px',
        borderRadius: '10px',
        backgroundColor: '#ffffff',
        border: '1px solid rgba(0,0,0,0.08)',
        boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
        overflow: 'hidden',
    }),

    menuList: (provided) => ({
        ...provided,
        padding: '6px',
        maxHeight: '280px',
    }),

    option: (provided, state) => ({
        ...provided,
        backgroundColor: state.isSelected
            ? 'rgba(34, 139, 34, 0.12)'
            : state.isFocused
                ? 'rgba(34, 139, 34, 0.06)'
                : '#ffffff',

        color: '#212529',
        padding: '10px 12px',
        cursor: 'pointer',
        fontSize: '0.9rem',

        '&:active': {
            backgroundColor: 'rgba(34, 139, 34, 0.15)',
        },
    }),
}

function SearchableSelect({ options, value, onChange, placeholder, isDisabled }: SearchableSelectProps) {
    const selectedOption = options.find((opt) => opt.value === value) || null

    return <Select options={options} value={selectedOption} onChange={(option) => onChange(option?.value || '')} placeholder={placeholder} isDisabled={isDisabled} styles={customStyles} isSearchable={true} isClearable={true} noOptionsMessage={() => 'No options found'} />
}

export default SearchableSelect
