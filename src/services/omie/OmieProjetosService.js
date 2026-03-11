const OmieProjetosClient = require('./OmieProjetosClient');
const ProjetoCache = require('../../models/ProjetoCache');

class OmieProjetosService {
  constructor() {
    this.client = new OmieProjetosClient();
  }

  /**
   * Lista todos os projetos do Omie
   */
  async listarProjetos(filtros = {}) {
    try {
      const params = {
        pagina: filtros.pagina || 1,
        registros_por_pagina: filtros.registros_por_pagina || 50,
        apenas_importado_api: filtros.apenas_importado_api || 'N',
        ...filtros
      };

      const resultado = await this.client.ListarProjetos(params);
      return {
        sucesso: true,
        dados: resultado
      };
    } catch (erro) {
      console.error('Erro ao listar projetos no Omie:', erro);
      return {
        sucesso: false,
        erro: erro.message || erro
      };
    }
  }

  /**
   * Sincroniza todos os projetos do Omie com o cache local
   */
  async sincronizarProjetos() {
    try {
      console.log('Iniciando sincronização de projetos...');
      
      let todosProjetos = [];
      let paginaAtual = 1;
      let totalPaginas = 1;

      // Buscar todas as páginas
      do {
        const resultado = await this.listarProjetos({
          pagina: paginaAtual,
          registros_por_pagina: 100
        });

        if (!resultado.sucesso) {
          throw new Error(resultado.erro);
        }

        const dados = resultado.dados;
        totalPaginas = dados.total_de_paginas;
        
        if (dados.cadastro && dados.cadastro.length > 0) {
          todosProjetos = todosProjetos.concat(dados.cadastro);
        }

        console.log(`Página ${paginaAtual}/${totalPaginas} processada (${dados.cadastro.length} projetos)`);
        paginaAtual++;

      } while (paginaAtual <= totalPaginas);

      // Salvar no cache
      return new Promise((resolve, reject) => {
        ProjetoCache.salvarProjetos(todosProjetos, (err, salvos) => {
          if (err) {
            console.error('Erro ao salvar projetos no cache:', err);
            reject(err);
          } else {
            console.log(`Sincronização concluída: ${salvos} projetos salvos`);
            resolve({
              sucesso: true,
              total_sincronizado: salvos,
              total_projetos: todosProjetos.length
            });
          }
        });
      });

    } catch (erro) {
      console.error('Erro ao sincronizar projetos:', erro);
      return {
        sucesso: false,
        erro: erro.message || erro
      };
    }
  }

  /**
   * Consulta um projeto específico
   */
  async consultarProjeto(codigo = null, codInt = null) {
    try {
      if (!codigo && !codInt) {
        throw new Error('É necessário informar o código ou código de integração');
      }

      const params = {
        codigo: codigo,
        codInt: codInt
      };

      const resultado = await this.client.ConsultarProjeto(params);
      return {
        sucesso: true,
        dados: resultado
      };
    } catch (erro) {
      console.error('Erro ao consultar projeto no Omie:', erro);
      return {
        sucesso: false,
        erro: erro.message || erro
      };
    }
  }

  /**
   * Inclui um novo projeto
   */
  async incluirProjeto(dados) {
    try {
      const params = {
        codInt: dados.codInt || null,
        nome: dados.nome,
        inativo: dados.inativo || 'N'
      };

      const resultado = await this.client.IncluirProjeto(params);
      return {
        sucesso: true,
        dados: resultado
      };
    } catch (erro) {
      console.error('Erro ao incluir projeto no Omie:', erro);
      return {
        sucesso: false,
        erro: erro.message || erro
      };
    }
  }

  /**
   * Altera um projeto existente
   */
  async alterarProjeto(dados) {
    try {
      const params = {
        codigo: dados.codigo || null,
        codInt: dados.codInt || null,
        nome: dados.nome,
        inativo: dados.inativo
      };

      const resultado = await this.client.AlterarProjeto(params);
      return {
        sucesso: true,
        dados: resultado
      };
    } catch (erro) {
      console.error('Erro ao alterar projeto no Omie:', erro);
      return {
        sucesso: false,
        erro: erro.message || erro
      };
    }
  }

  /**
   * Exclui um projeto
   */
  async excluirProjeto(codigo = null, codInt = null) {
    try {
      if (!codigo && !codInt) {
        throw new Error('É necessário informar o código ou código de integração');
      }

      const params = {
        codigo: codigo,
        codInt: codInt
      };

      const resultado = await this.client.ExcluirProjeto(params);
      return {
        sucesso: true,
        dados: resultado
      };
    } catch (erro) {
      console.error('Erro ao excluir projeto no Omie:', erro);
      return {
        sucesso: false,
        erro: erro.message || erro
      };
    }
  }
}

module.exports = OmieProjetosService;