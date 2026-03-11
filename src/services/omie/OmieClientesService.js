const OmieClientesClient = require('./OmieClientesClient');
const ClienteCache = require('../../models/ClienteCache');

class OmieClientesService {
  constructor() {
    this.client = new OmieClientesClient();
  }

  /**
   * Lista clientes resumidos do Omie
   */
  async listarClientesResumido(filtros = {}) {
    try {
      const params = {
        pagina: filtros.pagina || 1,
        registros_por_pagina: filtros.registros_por_pagina || 50,
        apenas_importado_api: filtros.apenas_importado_api || 'N',
        ...filtros
      };

      const resultado = await this.client.ListarClientesResumido(params);
      return {
        sucesso: true,
        dados: resultado
      };
    } catch (erro) {
      console.error('Erro ao listar clientes no Omie:', erro);
      return {
        sucesso: false,
        erro: erro.message || erro
      };
    }
  }

  /**
   * Sincroniza todos os clientes do Omie com o cache local
   */
  async sincronizarClientes() {
    try {
      console.log('Iniciando sincronização de clientes...');
      
      let todosClientes = [];
      let paginaAtual = 1;
      let totalPaginas = 1;

      // Buscar todas as páginas
      do {
        const resultado = await this.listarClientesResumido({
          pagina: paginaAtual,
          registros_por_pagina: 100
        });

        if (!resultado.sucesso) {
          throw new Error(resultado.erro);
        }

        const dados = resultado.dados;
        totalPaginas = dados.total_de_paginas;
        
        if (dados.clientes_cadastro_resumido && dados.clientes_cadastro_resumido.length > 0) {
          todosClientes = todosClientes.concat(dados.clientes_cadastro_resumido);
        }

        console.log(`Página ${paginaAtual}/${totalPaginas} processada (${dados.clientes_cadastro_resumido.length} clientes)`);
        paginaAtual++;

      } while (paginaAtual <= totalPaginas);

      // Salvar no cache
      return new Promise((resolve, reject) => {
        ClienteCache.salvarClientes(todosClientes, (err, salvos) => {
          if (err) {
            console.error('Erro ao salvar clientes no cache:', err);
            reject(err);
          } else {
            console.log(`Sincronização concluída: ${salvos} clientes salvos`);
            resolve({
              sucesso: true,
              total_sincronizado: salvos,
              total_clientes: todosClientes.length
            });
          }
        });
      });

    } catch (erro) {
      console.error('Erro ao sincronizar clientes:', erro);
      return {
        sucesso: false,
        erro: erro.message || erro
      };
    }
  }

  /**
   * Consulta um cliente específico
   */
  async consultarCliente(codigo = null, codigoIntegracao = null) {
    try {
      if (!codigo && !codigoIntegracao) {
        throw new Error('É necessário informar o código ou código de integração');
      }

      const params = {
        codigo_cliente_omie: codigo,
        codigo_cliente_integracao: codigoIntegracao
      };

      const resultado = await this.client.ConsultarCliente(params);
      return {
        sucesso: true,
        dados: resultado
      };
    } catch (erro) {
      console.error('Erro ao consultar cliente no Omie:', erro);
      return {
        sucesso: false,
        erro: erro.message || erro
      };
    }
  }
}

module.exports = OmieClientesService;