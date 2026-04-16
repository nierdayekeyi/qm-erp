#!/bin/bash
# 强制安装OpenSSL
sudo docker exec erp-api bash -c "apt-get update -y && apt-get install -y openssl"
sudo docker restart erp-api
