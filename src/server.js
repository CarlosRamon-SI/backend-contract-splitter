const app = require('./app');
const { db, initDatabase } = require('./config/database');

const PORT = process.env.PORT || 3030;

initDatabase();

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});

process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Banco de dados fechado');
    process.exit(0);
  });
});