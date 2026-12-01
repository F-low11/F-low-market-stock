const createApp = require('./app');
const openDatabase = require('./db');

const port = Number(process.env.PORT || 3000);
createApp(openDatabase(process.env.DB_FILE || 'data/app.db')).listen(port, '127.0.0.1', () => {
  console.log('Listening at http://localhost:' + port);
});
