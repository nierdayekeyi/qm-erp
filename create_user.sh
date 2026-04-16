#!/bin/bash
sudo docker exec erp-postgres psql -U postgres -d erp -c "SELECT * FROM users;"
