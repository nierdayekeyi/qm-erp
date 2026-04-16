import os
import re

dist_dir = r"C:\Users\Administrator\Desktop\ERP-CRM\app\dist\assets"
excluded = ['index', 'CrudPage', 'dialog', 'vendor', 'mockData', 'db']

issues = []
all_files = []

for f in os.listdir(dist_dir):
    if f.endswith('.js'):
        name = f.split('-')[0]
        if any(name.startswith(e) for e in excluded):
            continue
        all_files.append(f)

# Check for duplicates
from collections import Counter
name_counts = Counter(f.split('-')[0] for f in all_files)
duplicates = {k: v for k, v in name_counts.items() if v > 1}

print("=== 重复文件 (有多个哈希版本) ===")
for name, count in sorted(duplicates.items()):
    files = [f for f in all_files if f.startswith(name + '-')]
    print(f"  {name}: {count} 个版本")
    for ff in sorted(files):
        with open(os.path.join(dist_dir, ff), 'r', encoding='utf-8', errors='ignore') as fp:
            content = fp.read()
            has_formFields = 'formFields' in content
            form_fields_match = re.search(r'formFields:\s*(\[[\s\S]*?\])', content)
            if form_fields_match:
                form_str = form_fields_match.group(1)[:100]
                if 'key:' in content or 'label:' in content:
                    print(f"    OK {ff}")
                else:
                    print(f"    ERR {ff} - formFields empty or invalid")
                    issues.append(ff)
            else:
                print(f"    ??? {ff} - no formFields found")

print(f"\n=== 问题文件总数: {len(issues)} ===")
for i in issues:
    print(f"  {i}")
