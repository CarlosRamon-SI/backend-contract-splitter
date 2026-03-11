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
          console.log(`  ${col.name} (${col.type}) - NOT NULL: ${col.notnull}, DEFAULT: ${col.dflt_value}`);
        });

        // 2. Mostrar alguns dados de exemplo
        db.all(`SELECT * FROM custos_mensais LIMIT 3`, [], (err, rows) => {
          if (err) {
            console.error('Erro ao buscar dados de exemplo:', err);
            return reject(err);
          }

          console.log('\n=== DADOS DE EXEMPLO ===');
          rows.forEach(row => {
            console.log(JSON.stringify(row, null, 2));
          });

          // 3. Criar tabela temporária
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

            // 4. Construir INSERT baseado nas colunas que realmente existem
            const columnNames = columns.map(c => c.name);
            const hasRegiao = columnNames.includes('regiao');
            
            console.log(`\nColuna 'regiao' existe? ${hasRegiao}`);
            console.log(`Coluna 'updated_at' existe? ${columnNames.includes('updated_at')}`);

            // Montar o INSERT de forma segura
            let insertColumns = ['id', 'mes_referencia', 'descricao', 'valor_total', 'status', 'created_at', 'rateado_at'];
            let selectColumns = ['id', 'mes_referencia', 'descricao', 'valor_total', 'status', 'created_at', 'rateado_at'];
            
            // Adicionar regiao
            insertColumns.push('regiao');
            if (hasRegiao) {
              selectColumns.push("COALESCE(regiao, 'United States') as regiao");
            } else {
              selectColumns.push("'United States' as regiao");
            }

            // Adicionar updated_at
            insertColumns.push('updated_at');
            selectColumns.push('COALESCE(updated_at, created_at) as updated_at');

            const insertSQL = `
              INSERT INTO custos_mensais_new (${insertColumns.join(', ')})
              SELECT ${selectColumns.join(', ')}
              FROM custos_mensais
            `;

            console.log('\n=== QUERY DE MIGRAÇÃO ===');
            console.log(insertSQL);

            // 5. Executar a cópia
            console.log('\nCopiando dados...');
            db.run(insertSQL, (err) => {
              if (err) {
                console.error('\n❌ Erro ao copiar dados:', err);
                console.error('Código do erro:', err.code);
                console.error('Mensagem:', err.message);
                return reject(err);
              }

              console.log('✅ Dados copiados com sucesso');

              // 6. Verificar quantos registros foram copiados
              db.get(`SELECT COUNT(*) as total FROM custos_mensais_new`, [], (err, result) => {
                if (err) {
                  console.error('Erro ao contar registros:', err);
                  return reject(err);
                }

                console.log(`\n✅ Total de registros copiados: ${result.total}`);

                // 7. Remover tabela antiga
                db.run(`DROP TABLE custos_mensais`, (err) => {
                  if (err) {
                    console.error('Erro ao remover tabela antiga:', err);
                    return reject(err);
                  }

                  console.log('✅ Tabela antiga removida');

                  // 8. Renomear tabela temporária
                  db.run(`ALTER TABLE custos_mensais_new RENAME TO custos_mensais`, (err) => {
                    if (err) {
                      console.error('Erro ao renomear tabela:', err);
                      return reject(err);
                    }

                    console.log('✅ Tabela renomeada com sucesso');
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