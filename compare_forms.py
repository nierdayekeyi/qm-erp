import os, json

# Get all forms from 简道云
forms = {}
with open(r'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-forms\all-entries.json', encoding='utf-8') as f:
    data = json.load(f)
    for e in data:
        if e.get('type') == 'form':
            forms[e['name']] = False

# Get all TSX pages
pages_dir = r'C:\Users\Administrator\Desktop\ERP-CRM\app\src\pages'
for root, dirs, files in os.walk(pages_dir):
    for fn in files:
        if fn.endswith('.tsx'):
            name = fn.replace('.tsx', '')
            if name in forms:
                forms[name] = True

missing = [name for name, done in forms.items() if not done]
print(f'总表单数: {len(forms)}, 已复制: {sum(forms.values())}, 缺失: {len(missing)}')
print()
for name in sorted(missing):
    print(name)
