import subprocess
import sys

# Fix app.module.js require paths
subprocess.run(['sudo', 'sed', '-i', 's|require("./modules/|require("./src/modules/|g',
                '/tmp/dist_contents/app.module.js'], check=True)

# Check result
result = subprocess.run(['grep', 'require.*modules', '/tmp/dist_contents/app.module.js'],
                       capture_output=True, text=True)
print("Fixed require paths:")
print(result.stdout)

# Copy fixed files back to container
subprocess.run(['sudo', 'docker', 'cp', '/tmp/dist_contents/app.module.js',
                '9b3b1ae4d3f4:/app/dist/app.module.js'], check=True)
print("Copied fixed app.module.js")

# Also copy the src/app.module.js (with UploadModule already in imports)
src_app_module = '/tmp/dist_contents/src/app.module.js'
subprocess.run(['sudo', 'docker', 'cp', src_app_module,
                '9b3b1ae4d3f4:/app/dist/src/app.module.js'], check=True)
print("Copied src/app.module.js")

# Copy upload module files if they exist
subprocess.run(['sudo', 'docker', 'cp', '/tmp/dist_contents/src/modules/upload/.',
                '9b3b1ae4d3f4:/app/dist/src/modules/upload/'], check=True)
print("Copied upload module")

# Copy main.js if needed
subprocess.run(['sudo', 'docker', 'cp', '/tmp/dist_contents/src/main.js',
                '9b3b1ae4d3f4:/app/dist/src/main.js'], check=True)
print("Copied src/main.js")

print("All files restored!")
