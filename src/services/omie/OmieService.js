// ../src/services/omie/OmieService.js
const OmieClient = require('./OmieClient');

class OmieService {
  constructor() {
    this.client = new OmieClient();
  }

  /**
   * Cria uma conta a pagar no Omie
   * @param {Object} dados - Dados da conta a pagar
   * @returns {Promise}
   */
  async criarContaPagar(dados) {
    try {
      const contaPagar = this.montarContaPagar(dados);
      const resultado = await this.client.IncluirContaPagar(contaPagar);
      return {
        sucesso: true,
        dados: resultado
      };
    } catch (erro) {
      console.error('Erro ao criar conta a pagar no Omie:', erro);
      return {
        sucesso: false,
        erro: erro.message || erro
      };
    }
  }

  /**
   * Cria múltiplas contas a pagar em lote
   * @param {Array} listaContas - Array de contas a pagar
   * @param {Object} opcoes - { dryRun: boolean }
   * @returns {Promise}
   */
  async criarContasPorLote(listaContas, { dryRun = false } = {}) {
    const loteId = Date.now().toString();
    const contasFormatadas = listaContas.map(dados => this.montarContaPagar(dados));
    const lote = { lote: loteId, conta_pagar_cadastro: contasFormatadas };

    if (dryRun) {
      return {
        sucesso: true,
        dry_run: true,
        lote_id: loteId,
        total: contasFormatadas.length,
        contas_formatadas: contasFormatadas
      };
    }

    try {
      const resultado = await this.client.IncluirContaPagarPorLote(lote);
      return { sucesso: true, dados: resultado };
    } catch (erro) {
      console.error('Erro ao criar contas em lote no Omie:', erro);
      return { sucesso: false, erro: erro.message || erro };
    }
  }

  /**
   * Monta o objeto de conta a pagar no formato Omie
   * @param {Object} dados
   * @returns {Object}
   */
  montarContaPagar(dados) {
    return {
      codigo_lancamento_integracao: dados.codigo_lancamento_integracao || null,
      codigo_cliente_fornecedor: dados.codigo_cliente_fornecedor || 5376200658,
      data_vencimento: dados.data_vencimento,
      valor_documento: dados.valor_documento,
      codigo_categoria: dados.codigo_categoria,
      data_previsao: dados.data_vencimento,
      observacao: dados.observacao,
      codigo_projeto: dados.codigo_projeto,
      codigo_tipo_documento: dados.codigo_tipo_documento
    };
  }
}

module.exports = OmieService;