import re

with open('C:/Users/Administrator/Desktop/ERP-CRM/app/dist/assets/CrudPage-Cpsaig1r.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Find normalizeItem function
idx = content.find('normalizeItem')
if idx >= 0:
    print("Found normalizeItem at:", idx)
    print(content[idx:idx+600])
else:
    print("normalizeItem NOT found")

# Check for new code patterns
for pattern in ['rawData', '双重嵌套', '解套', 'typeof rawData', 'data.data']:
    if pattern in content:
        print(f"Found: {pattern}")
    else:
        print(f"NOT found: {pattern}")
