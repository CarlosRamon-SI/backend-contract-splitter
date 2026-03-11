const { db } = require('../config/database');

class Contrato {
  static listarTodos(callback) {
    db.all('SELECT * FROM contratos ORDER BY regiao, nome_cliente', [], callback);
  }

  static listarPorRegiao(regiao, callback) {
    db.all(
      'SELECT * FROM contratos WHERE regiao = ? ORDER BY nome_cliente',
      [regiao],
      callback
    );
  }

  static buscarPorId(id, callback) {
    db.get('SELECT * FROM contratos WHERE id = ?', [id], callback);
  }

  static criar(dados, callback) {
    const { nome_cliente, volume_gb, status, projeto_id, regiao } = dados;
    const statusFinal = status || 'ativo';
    const regiaoFinal = regiao || 'United States';

    // Validar região
    if (regiaoFinal !== 'United States' && regiaoFinal !== 'Europe') {
      return callback(new Error('Região deve ser "United States" ou "Europe"'));
    }

    db.run(
      'INSERT INTO contratos (nome_cliente, volume_gb, status, projeto_id, regiao) VALUES (?, ?, ?, ?, ?)',
      [nome_cliente, volume_gb, statusFinal, projeto_id || null, regiaoFinal],
      callback
    );
  }

  static atualizar(id, dados, callback) {
    const { nome_cliente, volume_gb, status, projeto_id, regiao } = dados;
    const campos = [];
    const valores = [];

    if (nome_cliente !== undefined) {
      campos.push('nome_cliente = ?');
      valores.push(nome_cliente);
    }
    if (volume_gb !== undefined) {
      campos.push('volume_gb = ?');
      valores.push(volume_gb);
    }
    if (status !== undefined) {
      campos.push('status = ?');
      valores.push(status);
    }
    if (projeto_id !== undefined) {
      campos.push('projeto_id = ?');
      valores.push(projeto_id);
    }
    if (regiao !== undefined) {
      // Validar região
      if (regiao !== 'United States' && regiao !== 'Europe') {
        return callback(new Error('Região deve ser "United States" ou "Europe"'));
      }
      campos.push('regiao = ?');
      valores.push(regiao);
    }

    if (campos.length === 0) {
      return callback(new Error('Nenhum campo para atualizar'));
    }

    campos.push('updated_at = CURRENT_TIMESTAMP');
    valores.push(id);

    const sql = `UPDATE contratos SET ${campos.join(', ')} WHERE id = ?`;
    db.run(sql, valores, callback);
  }

  static deletar(id, callback) {
    db.run('DELETE FROM contratos WHERE id = ?', [id], callback);
  }
}

module.exports = Contrato;