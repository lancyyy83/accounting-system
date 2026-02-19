// Shared TypeScript definitions for vendors matching the database enum types

// account_group_type in Postgres
export type AccountGroupType = 'Regular' | 'One-Time'

// vendor_status enum
export type VendorStatus = 'Active' | 'Blocked' | 'On-Hold'

// payment_term_type enum
export type PaymentTermType =
  | 'Net 15'
  | 'Net 30'
  | 'Net 60'
  | 'Net 90'
  | 'COD'
  | '2/10 Net 30'
  | 'Prepayment'

// helper lists for dropdowns (optional)
export const accountGroupOptions: AccountGroupType[] = ['Regular', 'One-Time']
export const vendorStatusOptions: VendorStatus[] = ['Active', 'Blocked', 'On-Hold']
export const paymentTermOptions: PaymentTermType[] = [
  'COD',
  'Net 15',
  'Net 30',
  'Net 60',
  'Prepayment',
]
