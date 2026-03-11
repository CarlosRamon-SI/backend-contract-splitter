// migrations/fix_custos_mensais_unique_constraint.js
const { db } = require('../src/config/database');

async function fixUniqueConstraint() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      console.log('Iniciando migração da tabela custos_mensais...');

      // 1. Mostrar estrutura completa da tabela atual
      db.all(`PRAGMA table_info(custos_mensais)`, [], (err, columns) => {
        if (err) {
          console.error('Erro ao verificar estrutura da tabela:', err);
          return reject(err);
        }

        console.log('\n=== ESTRUTURA DA TABELA ATUAL ===');
        columns.forEach(col => {
          console.log(`  ${col.name} (${col.type})`);
        });

        // 2. Criar tabela temporária
        db.run(`
          CREATE TABLE custos_mensais_new (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mes_referencia TEXT NOT NULL,
            descricao TEXT,
            valor_total REAL NOT NULL,
            regiao TEXT DEFAULT 'United States' CHECK(regiao IN ('United States', 'Europe')),
            status TEXT CHECK(status IN ('pendente', 'rateado', 'cancelado')) DEFAULT 'pendente',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            rateado_at DATETIME,
            UNIQUE(mes_referencia, regiao)
          )
        `, (err) => {
          if (err) {
            console.error('Erro ao criar tabela temporária:', err);
            return reject(err);
          }

          console.log('\n✅ Tabela temporária criada');

          // 3. Copiar dados - SEM updated_at no SELECT pois não existe
          const insertSQL = `
            INSERT INTO custos_mensais_new 
              (id, mes_referencia, descricao, valor_total, status, created_at, rateado_at, regiao, updated_at)
            SELECT 
              id, 
              mes_referencia, 
              descricao, 
              valor_total, 
              status, 
              created_at, 
              rateado_at, 
              COALESCE(regiao, 'United States') as regiao,
              created_at as updated_at
            FROM custos_mensais
          `;

          console.log('\n=== COPIANDO DADOS ===');
          db.run(insertSQL, (err) => {
            if (err) {
              console.error('\n❌ Erro ao copiar dados:', err);
              return reject(err);
            }

            console.log('✅ Dados copiados com sucesso');

            // 4. Verificar quantos registros foram copiados
            db.get(`SELECT COUNT(*) as total FROM custos_mensais_new`, [], (err, result) => {
              if (err) {
                console.error('Erro ao contar registros:', err);
                return reject(err);
              }

              console.log(`✅ Total de registros copiados: ${result.total}`);

              // 5. Remover tabela antiga
              db.run(`DROP TABLE custos_mensais`, (err) => {
                if (err) {
                  console.error('Erro ao remover tabela antiga:', err);
                  return reject(err);
                }

                console.log('✅ Tabela antiga removida');

                // 6. Renomear tabela temporária
                db.run(`ALTER TABLE custos_mensais_new RENAME TO custos_mensais`, (err) => {
                  if (err) {
                    console.error('Erro ao renomear tabela:', err);
                    return reject(err);
                  }

                  console.log('✅ Tabela renomeada com sucesso');

                  // 7. Verificar resultado final
                  db.all(`SELECT id, mes_referencia, regiao, status FROM custos_mensais`, [], (err, rows) => {
                    if (err) {
                      console.error('Erro ao verificar dados finais:', err);
                    } else {
                      console.log('\n=== DADOS MIGRADOS ===');
                      rows.forEach(row => {
                        console.log(`  ID ${row.id}: ${row.mes_referencia} | ${row.regiao} | ${row.status}`);
                      });
                    }

                    console.log('\n🎉 Migração concluída! Agora você pode ter o mesmo mês para regiões diferentes.\n');
                    resolve();
                  });
                });
              });
            });
          });
        });
      });
    });
  });
}

// Execute se rodar diretamente
if (require.main === module) {
  fixUniqueConstraint()
    .then(() => {
      console.log('✅ Migration executada com sucesso!');
      process.exit(0);
    })
    .catch(err => {
      console.error('\n❌ Erro na migration:', err);
      process.exit(1);
    });
}

module.exports = fixUniqueConstraint;