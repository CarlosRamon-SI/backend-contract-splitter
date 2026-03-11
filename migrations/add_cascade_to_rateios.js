// Migration sugerida: add_cascade_to_rateios.js
const { db } = require('../src/config/database');

async function addCascadeToRateios() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      console.log('Adicionando CASCADE à tabela rateios...');

      // Criar nova tabela com CASCADE
      db.run(`
        CREATE TABLE rateios_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          custo_mensal_id INTEGER NOT NULL,
          contrato_id INTEGER NOT NULL,
          nome_cliente TEXT NOT NULL,
          volume_gb INTEGER NOT NULL,
          percentual REAL NOT NULL,
          valor_rateado REAL NOT NULL,
          omie_lancamento_id INTEGER,
          status TEXT CHECK(status IN ('calculado', 'enviado_omie', 'erro')) DEFAULT 'calculado',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (custo_mensal_id) REFERENCES custos_mensais(id) ON DELETE CASCADE,
          FOREIGN KEY (contrato_id) REFERENCES contratos(id)
        )
      `, (err) => {
        if (err) return reject(err);

        // Copiar dados
        db.run(`
          INSERT INTO rateios_new 
          SELECT * FROM rateios
        `, (err) => {
          if (err) return reject(err);

          // Drop e rename
          db.run(`DROP TABLE rateios`, (err) => {
            if (err) return reject(err);

            db.run(`ALTER TABLE rateios_new RENAME TO rateios`, (err) => {
              if (err) return reject(err);
              console.log('✅ CASCADE adicionado com sucesso!');
              resolve();
            });
          });
        });
      });
    });
  });
}

module.exports = addCascadeToRateios;