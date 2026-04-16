#!/bin/bash
docker exec erp-postgres psql -U erp_user -d erp_db -t -A -c "SELECT id, storeName, recordNo FROM generic_records LIMIT 5;"
docker exec erp-postgres psql -U erp_user -d erp_db -t -A -c "SELECT id, name, type FROM Contact LIMIT 5;"
