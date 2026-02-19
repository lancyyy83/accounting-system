import os
import re

files_to_update = [
    'src/pages/TransactionEntry/TransactionEntry.tsx',
    'src/pages/GeneralLedger/Ledger.tsx',
    'src/pages/Reports/Reports.tsx',
    'src/pages/Approval/Approval.tsx',
    'src/pages/Obr/ObligationRequest.tsx',
    'src/pages/Settings/Setting.tsx',
    'src/pages/AssetRegistry/AssetRegistry.tsx',
    'src/pages/Settings/Components/FUserLogs/UserLogs.tsx',
    'src/pages/Liability/Liability.tsx',
    'src/pages/Templates.tsx',
    'src/pages/Settings/Components/FWorkFlow/WorkFlow.tsx',
    'src/pages/Settings/Components/FBudgetControl/BudgetControl.tsx',
    'src/pages/Settings/Components/FCharts/Charts.tsx',
    'src/pages/Settings/Components/FAssetsDepreciation/AssetsDepreciation.tsx',
    'src/pages/Settings/Components/FUserRole/UserRole.tsx',
    'src/pages/Settings/Components/FTransactionRules/TransactionRules.tsx',
    'src/pages/Settings/Components/FAuditTrail/AuditTrail.tsx',
    'src/pages/Settings/Components/FDepartments/Departments.tsx',
    'src/pages/Settings/Components/FGeneral/General.tsx'
]

for file_path in files_to_update:
    full_path = os.path.join(os.getcwd(), file_path)
    if not os.path.exists(full_path):
        print(f"File not found: {file_path}")
        continue
    
    with open(full_path, 'r') as f:
        content = f.read()
    
    # 1. Update row to have flex-nowrap
    content = content.replace('className="row h-100"', 'className="row h-100 flex-nowrap"')
    
    # 2. Update col-2 to col-auto
    # Use regex to handle potential classes like h-100
    content = re.sub(r'className="col-2([^"]*)"', r'className="col-auto p-0\1"', content)
    
    # 3. Update col-10 to col
    content = re.sub(r'className="col-10([^"]*)"', r'className="col\1"', content)
    
    with open(full_path, 'w') as f:
        f.write(content)
    print(f"Updated {file_path}")
