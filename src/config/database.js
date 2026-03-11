const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../../contratos.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err);
  } else {
    console.log('Conectado ao banco de dados SQLite');
  }
});

function initDatabase() {
  // Tabela de contratos
  db.run(`
    CREATE TABLE IF NOT EXISTS contratos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome_cliente TEXT NOT NULL,
      volume_gb INTEGER NOT NULL,
      status TEXT CHECK(status IN ('ativo', 'inativo')) DEFAULT 'ativo',
      projeto_id INTEGER,
      regiao TEXT DEFAULT 'United States' CHECK(regiao IN ('United States', 'Europe')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Erro ao criar tabela contratos:', err);
    else console.log('Tabela contratos pronta');
  });

  // Tabela de cache de projetos
  db.run(`
    CREATE TABLE IF NOT EXISTS projetos_cache (
      codigo INTEGER PRIMARY KEY,
      nome TEXT NOT NULL,
      inativo TEXT DEFAULT 'N',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Erro ao criar tabela projetos_cache:', err);
    else console.log('Tabela projetos_cache pronta');
  });

  // Tabela de cache de clientes
  db.run(`
    CREATE TABLE IF NOT EXISTS clientes_cache (
      codigo_cliente INTEGER PRIMARY KEY,
      nome_fantasia TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Erro ao criar tabela clientes_cache:', err);
    else console.log('Tabela clientes_cache pronta');
  });

  // Tabela de custos mensais - ATUALIZADA
  db.run(`
    CREATE TABLE IF NOT EXISTS custos_mensais (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mes_referencia TEXT NOT NULL,
      descricao TEXT,
      valor_total REAL NOT NULL,
      regiao TEXT DEFAULT 'United States' CHECK(regiao IN ('United States', 'Europe')),
      status TEXT CHECK(status IN ('pendente', 'rateado', 'cancelado')) DEFAULT 'pendente',
      data_vencimento DATE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      rateado_at DATETIME,
      UNIQUE(mes_referencia, regiao)
    )
  `, (err) => {
    if (err) console.error('Erro ao criar tabela custos_mensais:', err);
    else console.log('Tabela custos_mensais pronta');
  });

  // Tabela de rateios
  db.run(`
    CREATE TABLE IF NOT EXISTS rateios (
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
    if (err) console.error('Erro ao criar tabela rateios:', err);
    else console.log('Tabela rateios pronta');
  });
}

module.exports = { db, initDatabase };