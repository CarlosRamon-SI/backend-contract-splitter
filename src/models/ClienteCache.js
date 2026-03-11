const { db } = require('../config/database');

class ClienteCache {
  /**
   * Salva ou atualiza clientes em cache
   */
  static salvarClientes(clientes, callback) {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO clientes_cache (codigo_cliente, nome_fantasia, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
    `);

    let erros = [];
    let salvos = 0;

    clientes.forEach((cliente, index) => {
      stmt.run([
        cliente.codigo_cliente, 
        cliente.nome_fantasia || cliente.razao_social || 'Sem nome'
      ], (err) => {
        if (err) {
          erros.push({ cliente: cliente.codigo_cliente, erro: err.message });
        } else {
          salvos++;
        }

        // Última iteração
        if (index === clientes.length - 1) {
          stmt.finalize();
          callback(erros.length > 0 ? erros : null, salvos);
        }
      });
    });
  }

  /**
   * Lista todos os clientes em cache
   */
  static listarTodos(callback) {
    db.all(
      'SELECT codigo_cliente, nome_fantasia FROM clientes_cache ORDER BY nome_fantasia',
      [],
      callback
    );
  }

  /**
   * Busca cliente por código
   */
  static buscarPorCodigo(codigo_cliente, callback) {
    db.get(
      'SELECT codigo_cliente, nome_fantasia FROM clientes_cache WHERE codigo_cliente = ?',
      [codigo_cliente],
      callback
    );
  }

  /**
   * Busca clientes por nome (LIKE)
   */
  static buscarPorNome(nome, callback) {
    db.all(
      'SELECT codigo_cliente, nome_fantasia FROM clientes_cache WHERE nome_fantasia LIKE ? ORDER BY nome_fantasia LIMIT 20',
      [`%${nome}%`],
      callback
    );
  }

  /**
   * Conta quantos clientes estão em cache
   */
  static contarClientes(callback) {
    db.get(
      'SELECT COUNT(*) as total, MAX(updated_at) as ultima_atualizacao FROM clientes_cache',
      [],
      callback
    );
  }

  /**
   * Limpa todo o cache
   */
  static limparCache(callback) {
    db.run('DELETE FROM clientes_cache', callback);
  }
}

module.exports = ClienteCache;