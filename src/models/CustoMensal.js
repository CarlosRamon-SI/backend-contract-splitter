const { db } = require('../config/database');

class CustoMensal {
  static criar(dados, callback) {
    const { mes_referencia, descricao, valor_total, regiao, data_vencimento } = dados;
    
    db.run(
      `INSERT INTO custos_mensais (mes_referencia, descricao, valor_total, regiao, data_vencimento, status) 
       VALUES (?, ?, ?, ?, ?, 'pendente')`,
      [mes_referencia, descricao || null, valor_total, regiao, data_vencimento],
      callback
    );
  }

  static listarTodos(callback) {
    db.all(
      `SELECT * FROM custos_mensais ORDER BY mes_referencia DESC`,
      [],
      callback
    );
  }

  static listarPorRegiao(regiao, callback) {
    db.all(
      `SELECT * FROM custos_mensais WHERE regiao = ? ORDER BY mes_referencia DESC`,
      [regiao],
      callback
    );
  }

  static buscarPorId(id, callback) {
    db.get(
      `SELECT * FROM custos_mensais WHERE id = ?`,
      [id],
      callback
    );
  }

  static buscarPorMes(mes_referencia, callback) {
    db.get(
      `SELECT * FROM custos_mensais WHERE mes_referencia = ?`,
      [mes_referencia],
      callback
    );
  }

  static atualizarStatus(id, status, callback) {
    db.run(
      `UPDATE custos_mensais 
       SET status = ?, rateado_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [status, id],
      callback
    );
  }

  static atualizar(id, dados, callback) {
    const { mes_referencia, valor_total, descricao, regiao, data_vencimento } = dados;
    const campos = [];
    const valores = [];

    if (mes_referencia !== undefined) {
      campos.push('mes_referencia = ?');
      valores.push(mes_referencia);
    }
    if (valor_total !== undefined) {
      campos.push('valor_total = ?');
      valores.push(valor_total);
    }
    if (descricao !== undefined) {
      campos.push('descricao = ?');
      valores.push(descricao);
    }
    if (regiao !== undefined) {
      campos.push('regiao = ?');
      valores.push(regiao);
    }
    if (data_vencimento !== undefined) {
      campos.push('data_vencimento = ?');
      valores.push(data_vencimento);
    }

    if (campos.length === 0) {
      return callback(new Error('Nenhum campo para atualizar'));
    }

    campos.push('updated_at = CURRENT_TIMESTAMP');
    valores.push(id);

    const sql = `UPDATE custos_mensais SET ${campos.join(', ')} WHERE id = ?`;
    db.run(sql, valores, callback);
  }

  static deletar(id, callback) {
    db.run('DELETE FROM custos_mensais WHERE id = ?', [id], callback);
  }
}

module.exports = CustoMensal;