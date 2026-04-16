import os

dist_path = 'C:/Users/Administrator/Desktop/ERP-CRM/app/dist'
src_path = 'C:/Users/Administrator/Desktop/ERP-CRM/app/src/components/CrudPage.tsx'

# List dist assets
print("=== Dist files (CrudPage) ===")
for f in os.listdir(os.path.join(dist_path, 'assets')):
    if 'Crud' in f:
        full = os.path.join(dist_path, 'assets', f)
        print(f, os.path.getsize(full), os.path.getmtime(full))

# Read first 500 chars of CrudPage dist
import glob
files = glob.glob(os.path.join(dist_path, 'assets', 'CrudPage-*.js'))
if files:
    with open(files[0], 'r', encoding='utf-8') as f:
        content = f.read()
    print("\nFile size:", len(content))
    # Check what's in the file
    for kw in ['normalize', 'fieldMap', 'normalizeItem', 'rawData', 'function']:
        count = content.count(kw)
        print(f"'{kw}' appears {count} times")
    
    # Print around "fieldMap" if found
    idx = content.find('fieldMap')
    if idx >= 0:
        print("\nAround 'fieldMap':", content[max(0,idx-50):idx+200])
    else:
        print("fieldMap not found in this file")
        # Maybe it's in index.js?
        print("\nSearching index.js...")
        idx2 = content.find('fieldMap')
        print(f"Found in index.js: {idx2 >= 0}")
