import shutil
import os

src = r"C:\Users\Administrator\Desktop\ERP-CRM\app\dist"
dst = r"C:\Users\Administrator\Desktop\ERP-CRM\dist_upload"

# Remove existing
if os.path.exists(dst):
    shutil.rmtree(dst)
os.makedirs(dst)

# Copy all files
for item in os.listdir(src):
    s = os.path.join(src, item)
    d = os.path.join(dst, item)
    if os.path.isdir(s):
        shutil.copytree(s, d)
    else:
        shutil.copy2(s, d)

print(f"Copied {len(os.listdir(dst))} items to {dst}")
