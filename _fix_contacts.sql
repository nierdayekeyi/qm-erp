UPDATE generic_records SET "storeName" = '往来单位' WHERE "storeName" = 'contacts';
SELECT "storeName", "recordNo", data->>'单位名称' as name FROM generic_records;
