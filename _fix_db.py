import psycopg2

conn = psycopg2.connect(
    host="122.51.105.243",
    port=5432,
    user="erp_user",
    password="erp_pass",
    database="erp_db"
)
cur = conn.cursor()

# Fix storeName
cur.execute("UPDATE generic_records SET \"storeName\" = %s WHERE \"storeName\" = %s", ('往来单位', 'contacts'))
print(f"Updated {cur.rowcount} rows")

# Verify
cur.execute("SELECT \"storeName\", \"recordNo\", data->>'单位名称' FROM generic_records")
for row in cur.fetchall():
    print(row)

conn.commit()
cur.close()
conn.close()
