// migrations/add_data_vencimento_to_custos_mensais.js
const { db } = require('../src/config/database');

async function addDataVencimento() {
  return new Promise((resolve, reject) => {
    console.log('Adicionando coluna data_vencimento à tabela custos_mensais...');

    db.run(
      `ALTER TABLE custos_mensais ADD COLUMN data_vencimento DATE`,
      (err) => {
        if (err) {
          // Se a coluna já existe, ignora o erro
          if (err.message.includes('duplicate column name')) {
            console.log('✅ Coluna data_vencimento já existe');
            resolve();
          } else {
            console.error('❌ Erro ao adicionar coluna:', err);
            reject(err);
          }
        } else {
          console.log('✅ Coluna data_vencimento adicionada com sucesso');
          resolve();
        }
      }
    );
  });
}

// Execute se rodar diretamente
if (require.main === module) {
  addDataVencimento()
    .then(() => {
      console.log('\n🎉 Migration concluída com sucesso!');
      process.exit(0);
    })
    .catch(err => {
      console.error('\n❌ Erro na migration:', err);
      process.exit(1);
    });
}

module.exports = addDataVencimento;