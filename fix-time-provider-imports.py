import os

# Path to search
base_path = "/home/ios-id/eos/workspace"

# Find all files with wrong import path
files_to_fix = []
for root, dirs, files in os.walk(base_path):
    for file in files:
        if file.endswith(".ts"):
            file_path = os.path.join(root, file)
            try:
                with open(file_path, 'r') as f:
                    content = f.read()
                    if 'import { getNow }' in content and 'time-provider.js' in content:
                        files_to_fix.append(file_path)
            except Exception as e:
                pass

print(f"Found {len(files_to_fix)} files with wrong time-provider import")

# Fix each file
for file_path in files_to_fix:
    with open(file_path, 'r') as f:
        content = f.read()
    
    # Replace wrong path with correct path
    fixed_content = content.replace(
        'import { getNow } from "../../../../packages/core/kernel/src/utils/time-provider.js";',
        'import { getNow } from "../../../../packages/core/kernel/src/time/time.provider.js";'
    )
    
    with open(file_path, 'w') as f:
        f.write(fixed_content)
    
    print(f"Fixed import path in {file_path}")

print("All import paths fixed!")