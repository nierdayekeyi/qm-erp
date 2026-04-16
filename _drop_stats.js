const mysql = require('mysql2/promise');
mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'liwr1045',
  database: 'erp'
}).then(c => {
  return c.query('DROP TABLE IF EXISTS styles_stats').then(() => {
    console.log('styles_stats table dropped');
    return c.end();
  });
}).catch(e => console.log('error:', e.message));
