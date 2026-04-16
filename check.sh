#!/bin/bash
sudo docker exec erp-api bash -c "ps aux | grep apt"
sudo docker exec erp-api bash -c "cat /etc/os-release"
sudo docker exec erp-api bash -c "openssl version" 2>&1 || echo "openssl not installed"
sudo docker logs erp-api --tail 100 2>&1 | tail -30
