#!/bin/bash
sudo docker exec erp-postgres psql -U postgres -d erp -c "SELECT tablename FROM pg_tables WHERE schemaname = 'public';"
