const { db } = require('../config/database');

class Rateio {
  static criar(dados, callback) {
    const { 
      custo_mensal_id, 
      contrato_id, 
      nome_cliente, 
      volume_gb, 
      percentual, 
      valor_rateado 
    } = dados;

    db.run(
      `INSERT INTO rateios 
       (custo_mensal_id, contrato_id, nome_cliente, volume_gb, percentual, valor_rateado) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [custo_mensal_id, contrato_id, nome_cliente, volume_gb, percentual, valor_rateado],
      callback
    );
  }

  static criarLote(rateios, callback) {
    const stmt = db.prepare(`
      INSERT INTO rateios 
      (custo_mensal_id, contrato_id, nome_cliente, volume_gb, percentual, valor_rateado) 
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    let erros = [];
    let salvos = 0;

    rateios.forEach((rateio, index) => {
      stmt.run([
        rateio.custo_mensal_id,
        rateio.contrato_id,
        rateio.nome_cliente,
        rateio.volume_gb,
        rateio.percentual,
        rateio.valor_rateado
      ], (err) => {
        if (err) {
          erros.push({ contrato: rateio.contrato_id, erro: err.message });
        } else {
          salvos++;
        }

        if (index === rateios.length - 1) {
          stmt.finalize();
          callback(erros.length > 0 ? erros : null, salvos);
        }
      });
    });
  }

  static listarPorCusto(custo_mensal_id, callback) {
    db.all(
      `SELECT r.*, c.projeto_id 
       FROM rateios r
       LEFT JOIN contratos c ON r.contrato_id = c.id
       WHERE r.custo_mensal_id = ?
       ORDER BY r.valor_rateado DESC`,
      [custo_mensal_id],
      callback
    );
  }

  static listarPorContrato(contrato_id, callback) {
    db.all(
      `SELECT r.*, cm.mes_referencia, cm.valor_total 
       FROM rateios r
       INNER JOIN custos_mensais cm ON r.custo_mensal_id = cm.id
       WHERE r.contrato_id = ?
       ORDER BY cm.mes_referencia DESC`,
      [contrato_id],
      callback
    );
  }

  static atualizarStatusOmie(id, omie_lancamento_id, status, callback) {
    db.run(
      `UPDATE rateios 
       SET omie_lancamento_id = ?, status = ? 
       WHERE id = ?`,
      [omie_lancamento_id, status, id],
      callback
    );
  }

  static deletarPorCusto(custo_mensal_id, callback) {
    db.run(
      `DELETE FROM rateios WHERE custo_mensal_id = ?`,
      [custo_mensal_id],
      callback
    );
  }

  static deletarPorId(id, callback) {
  db.run(
    `DELETE FROM rateios WHERE id = ?`,
    [id],
    callback
  );
}
}

module.exports = Rateio;