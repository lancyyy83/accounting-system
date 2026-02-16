import os
import re

url_pattern = re.compile(r'https?://localhost:3001/api')
import_stmt_pattern = re.compile(r'import\s+{[^}]*API_BASE_URL[^}]*}\s+from')

def process_file(file_path):
    print(f"Processing {file_path}...")
    with open(file_path, 'r') as f:
        content = f.read()

    # Detect depth to create relative path
    # src/pages/Settings/Components/FBudgetControl/AddAllocationForm.tsx
    # parts: ['src', 'pages', 'Settings', 'Components', 'FBudgetControl', 'AddAllocationForm.tsx']
    # relative to src/config/api.ts
    # depth = len(parts) - 1
    # if depth = 2 (src/components/Nav.tsx): ../config/api
    # if depth = 5 (src/pages/Settings/...): ../../../../config/api
    
    parts = file_path.split(os.sep)
    # Filter out empty parts if path starts with /
    parts = [p for p in parts if p]
    # Find index of 'src'
    try:
        src_idx = parts.index('src')
        depth = len(parts) - 1 - src_idx
        rel_path = '../' * (depth - 1) + 'config/api'
    except ValueError:
        print(f"Skipping {file_path}, not in src")
        return

    # Replace URL
    # Case 1: 'http://localhost:3001/api/endpoint' -> `${API_BASE_URL}/endpoint`
    # Case 2: `http://localhost:3001/api/${var}` -> `${API_BASE_URL}/${var}`
    
    # Replace single quoted strings
    new_content = re.sub(r"'http://localhost:3001/api([^']*)'", rf"`${{API_BASE_URL}}\1`", content)
    # Replace backticked strings
    new_content = re.sub(r"`http://localhost:3001/api([^`]*)`", rf"`${{API_BASE_URL}}\1`", new_content)
    # Replace double quoted strings
    new_content = re.sub(r'"http://localhost:3001/api([^"]*)"', rf"`${{API_BASE_URL}}\1`", new_content)

    if new_content != content:
        # URL was replaced, ensure import exists
        if not import_stmt_pattern.search(new_content):
            import_line = f"import {{ API_BASE_URL }} from '{rel_path}'\n"
            # Insert at the top but after other imports if possible, or just at the very top
            new_content = import_line + new_content
        
        with open(file_path, 'w') as f:
            f.write(new_content)
        print(f"Successfully updated {file_path}")
    else:
        print(f"No changes needed for {file_path}")

# Find all files
files_to_process = []
for root, dirs, files in os.walk('src'):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.ts'):
            file_path = os.path.join(root, file)
            with open(file_path, 'r') as f:
                if 'http://localhost:3001/api' in f.read():
                    files_to_process.append(file_path)

for f in files_to_process:
    process_file(f)
