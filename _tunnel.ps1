$proc = Start-Process -FilePath "ssh" -ArgumentList "-o StrictHostKeyChecking=no","-o ServerAliveInterval=30","-i C:\Users\Administrator\Desktop\ERP-CRM\ERP.pem","-R 3000:localhost:3000","ubuntu@122.51.105.243","echo tunnel_ok; sleep 86400" -WindowStyle Hidden -PassThru
$proc.Id
