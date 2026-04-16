#!/bin/bash
sudo docker exec erp-postgres psql -U erp_user -d erp_db -c "SELECT count(*) FROM basic_style_type"
