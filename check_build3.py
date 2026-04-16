import os

f = 'C:/Users/Administrator/Desktop/ERP-CRM/app/dist/assets/CrudPage-Cpsaig1r.js'
if os.path.exists(f):
    size = os.path.getsize(f)
    mtime = os.path.getmtime(f)
    with open(f, 'r', encoding='utf-8') as fp:
        content = fp.read()
    print(f"File size: {size}")
    print(f"Modified: {mtime}")
    print(f"Has 'rawData': {'rawData' in content}")
    print(f"Has 'fieldMap': {'fieldMap' in content}")
    print(f"Has '双重': {'双重' in content}")
    # Show what's in the normalizeItem area
    idx = content.find('fieldMap')
    if idx >= 0:
        print(f"\nAround fieldMap:\n{content[max(0,idx-20):idx+300]}")
else:
    print("File not found!")
