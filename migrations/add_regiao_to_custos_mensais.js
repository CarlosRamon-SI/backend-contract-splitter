// migrations/add_regiao_to_custos_mensais.js
const { db } = require('../src/config/database');

function addRegiaoToCustosMensais() {
  return new Promise((resolve, reject) => {
    db.run(
      `ALTER TABLE custos_mensais ADD COLUMN regiao TEXT DEFAULT 'United States' CHECK(regiao IN ('United States', 'Europe'))`,
      (err) => {
        if (err) {
          if (err.message.includes('duplicate column name')) {
            console.log('Coluna regiao já existe em custos_mensais');
            resolve();
          } else {
            reject(err);
          }
        } else {
          console.log('Coluna regiao adicionada a custos_mensais com sucesso');
          resolve();
        }
      }
    );
  });
}

if (require.main === module) {
  addRegiaoToCustosMensais()
    .then(() => {
      console.log('Migration concluída');
      process.exit(0);
    })
    .catch(err => {
      console.error('Erro na migration:', err);
      process.exit(1);
    });
}

module.exports = addRegiaoToCustosMensais;