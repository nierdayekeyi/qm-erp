#!/bin/bash
for f in /opt/erp/frontend/assets/*.js; do
  echo "=== $f ===" >> /tmp/api_check.txt
  grep -o 'api/[a-zA-Z/]*' "$f" 2>/dev/null >> /tmp/api_check.txt
done
cat /tmp/api_check.txt | sort -u
