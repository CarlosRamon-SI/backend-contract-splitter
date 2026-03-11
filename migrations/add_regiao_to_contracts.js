// migrations/add_regiao_to_contratos.js
const { db } = require('../src/config/database');

function addRegiaoColumn() {
  return new Promise((resolve, reject) => {
    db.run(
      `ALTER TABLE contratos ADD COLUMN regiao TEXT DEFAULT 'United States' CHECK(regiao IN ('United States', 'Europe'))`,
      (err) => {
        if (err) {
          // Se a coluna já existe, ignora o erro
          if (err.message.includes('duplicate column name')) {
            console.log('Coluna regiao já existe');
            resolve();
          } else {
            reject(err);
          }
        } else {
          console.log('Coluna regiao adicionada com sucesso');
          resolve();
        }
      }
    );
  });
}

// Execute se rodar diretamente
if (require.main === module) {
  addRegiaoColumn()
    .then(() => {
      console.log('Migration concluída');
      process.exit(0);
    })
    .catch(err => {
      console.error('Erro na migration:', err);
      process.exit(1);
    });
}

module.exports = addRegiaoColumn;