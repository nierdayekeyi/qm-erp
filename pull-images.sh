#!/bin/bash
# 拉取Docker镜像
python3 -c "import json; f=open('/etc/docker/daemon.json','w'); json.dump({'registry-mirrors':['https://registry.cn-hangzhou.aliyuncs.com']}, f); f.close()"
systemctl restart docker
sleep 3
docker pull postgres:16-alpine
docker pull node:20-alpine
