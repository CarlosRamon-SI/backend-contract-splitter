const { db } = require('../config/database');

class ProjetoCache {
  /**
   * Salva ou atualiza projetos em cache
   */
  static salvarProjetos(projetos, callback) {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO projetos_cache (codigo, nome, inativo, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    `);

    let erros = [];
    let salvos = 0;

    projetos.forEach((projeto, index) => {
      stmt.run([projeto.codigo, projeto.nome, projeto.inativo || 'N'], (err) => {
        if (err) {
          erros.push({ projeto: projeto.codigo, erro: err.message });
        } else {
          salvos++;
        }

        // Última iteração
        if (index === projetos.length - 1) {
          stmt.finalize();
          callback(erros.length > 0 ? erros : null, salvos);
        }
      });
    });
  }

  /**
   * Lista todos os projetos em cache
   */
  static listarTodos(callback) {
    db.all(
      'SELECT codigo, nome, inativo FROM projetos_cache WHERE inativo = ? ORDER BY nome',
      ['N'],
      callback
    );
  }

  /**
   * Busca projeto por código
   */
  static buscarPorCodigo(codigo, callback) {
    db.get(
      'SELECT codigo, nome, inativo FROM projetos_cache WHERE codigo = ?',
      [codigo],
      callback
    );
  }

  /**
   * Conta quantos projetos estão em cache
   */
  static contarProjetos(callback) {
    db.get(
      'SELECT COUNT(*) as total, MAX(updated_at) as ultima_atualizacao FROM projetos_cache',
      [],
      callback
    );
  }

  /**
   * Limpa todo o cache
   */
  static limparCache(callback) {
    db.run('DELETE FROM projetos_cache', callback);
  }
}

module.exports = ProjetoCache;