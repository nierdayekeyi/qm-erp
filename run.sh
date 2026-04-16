#!/bin/bash
# 安装OpenSSL并重启服务
sudo docker exec erp-api apt-get update
sudo docker exec erp-api apt-get install -y openssl
sudo docker restart erp-api
