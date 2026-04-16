#!/bin/bash
# 使用中科大镜像
python3 -c "import json; f=open('/etc/docker/daemon.json','w'); json.dump({'registry-mirrors':['https://docker.mirrors.ustc.edu.cn']}, f); f.close()"
systemctl restart docker
sleep 3
docker info | grep -A2 Mirrors
docker pull postgres:16-alpine
