#!/bin/bash
# 配置Docker镜像加速
mkdir -p /etc/docker
python3 -c "import json; f=open('/etc/docker/daemon.json','w'); json.dump({'registry-mirrors':['https://mirror.ccs.tencent.com']}, f); f.close()"
cat /etc/docker/daemon.json
systemctl restart docker
docker info | head -20
