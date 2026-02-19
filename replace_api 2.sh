#!/bin/bash

# Configuration
URL="http://localhost:3001/api"
IMPORT_LINE="import { API_BASE_URL } from "
VITE_COMP_IMPORT="'../../config/api'"
VITE_PAGE_IMPORT="'../config/api'"

# List of files to process
FILES=$(grep -l "$URL" src/**/*.tsx)

for FILE in $FILES; do
    echo "Processing $FILE..."
    
    # Determine import path depth
    # Count slashes to guess depth
    SLASHES=$(echo "$FILE" | tr -dc '/' | wc -c)
    # src/components/Nav.tsx -> 2
    # src/pages/Settings/Components/FBudgetControl/AddAllocationForm.tsx -> 5
    
    REL_PATH=""
    if [[ $SLASHES -eq 2 ]]; then
        REL_PATH="../config/api"
    elif [[ $SLASHES -eq 3 ]]; then
        REL_PATH="../../config/api"
    elif [[ $SLASHES -eq 4 ]]; then
        REL_PATH="../../../config/api"
    elif [[ $SLASHES -eq 5 ]]; then
        REL_PATH="../../../../config/api"
    elif [[ $SLASHES -eq 6 ]]; then
        REL_PATH="../../../../../config/api"
    fi

    # Replace URLs
    # Case 1: 'http://localhost:3001/api/endpoint' -> `${API_BASE_URL}/endpoint`
    # Case 2: `http://localhost:3001/api/${something}` -> `${API_BASE_URL}/${something}`
    
    sed -i '' "s|'http://localhost:3001/api|\\\`\${API_BASE_URL}|g" "$FILE"
    sed -i '' "s|http://localhost:3001/api/|\\\${API_BASE_URL}/|g" "$FILE"
    
    # Add backticks if we replaced a single quote at the start but not the end
    # Actually simpler: replace the whole string if it's strictly a string literal
    
    # Fix ending quotes if they are single quotes now
    # We replaced 'http://... with `${API_BASE_URL}... so we need to change ' to ` at the end too
    # This is complex with sed.
    
    # Let's use a simpler approach for the rest.
    # I will do it file by file with replace_string_in_file to be safe.
done
