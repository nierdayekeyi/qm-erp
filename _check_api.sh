#!/bin/bash
echo "=== Container API test ==="
sudo docker exec erp-api node -e "
const http=require('http');
http.get('http://localhost:3000/api/crud/colors',(r)=>{
  process.stdout.write('status: '+r.statusCode+'\n');
  let d='';
  r.on('data',(c)=>{d+=c});
  r.on('end',()=>{console.log(d.slice(0,200))});
});
"
