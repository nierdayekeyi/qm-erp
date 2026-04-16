#!/usr/bin/env python3
import subprocess

# Fix require paths in app.module.js
result = subprocess.run(
    ['sudo', 'sed', '-i', 's|require("./modules/|require("./src/modules/|g',
     '/tmp/dist_contents/app.module.js'],
    capture_output=True, text=True
)
print("sed stdout:", result.stdout)
print("sed stderr:", result.stderr)

# Verify
result2 = subprocess.run(['grep', 'require.*modules', '/tmp/dist_contents/app.module.js'],
                       capture_output=True, text=True)
print("Updated require paths:")
print(result2.stdout)

# Copy fixed app.module.js back
subprocess.run(['sudo', 'docker', 'cp', '/tmp/dist_contents/app.module.js',
                '9b3b1ae4d3f4:/app/dist/app.module.js'], check=True)
print("Copied fixed app.module.js")

# Copy upload module files (ensure they exist in dist/src/modules/upload/)
result3 = subprocess.run(['sudo', 'docker', 'exec', 'erp-api', 'ls', '/app/dist/src/modules/upload/'],
                       capture_output=True, text=True)
print("Upload module contents:", result3.stdout)
