const oracledb = require("oracledb");
(async ()=>{
  try {
    const cfg = { user: process.env.ORACLE_USER || 'fooddash', password: process.env.ORACLE_PASSWORD || '', connectString: process.env.ORACLE_CONNECT || 'localhost/XEPDB1' };
    console.log('Attempting connection with', cfg.user, cfg.connectString);
    const conn = await oracledb.getConnection(cfg);
    console.log('CONNECTED');
    await conn.close();
  } catch (err) {
    console.error('CONNECT_ERR', err);
    process.exit(1);
  }
})();
