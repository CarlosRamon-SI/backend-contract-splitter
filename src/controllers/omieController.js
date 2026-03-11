const OmieService = require('../services/omie/OmieService');
const OmieProjetosService = require('../services/omie/OmieProjetosService');
const OmieClientesService = require('../services/omie/OmieClientesService');

const omieService = new OmieService();
const omieProjetosService = new OmieProjetosService();
const omieClientesService = new OmieClientesService();

// Contas a Pagar
exports.criarContaPagar = async (req, res) => {
  try {
    const resultado = await omieService.criarContaPagar(req.body);
    
    if (resultado.sucesso) {
      res.status(201).json({
        mensagem: 'Conta a pagar criada no Omie com sucesso',
        dados: resultado.dados
      });
    } else {
      res.status(400).json({
        erro: 'Falha ao criar conta no Omie',
        detalhes: resultado.erro
      });
    }
  } catch (erro) {
    res.status(500).json({
      erro: 'Erro interno ao processar requisição',
      detalhes: erro.message
    });
  }
};

exports.criarContasPorLote = async (req, res) => {
  try {
    const { contas } = req.body;
    const dryRun = req.query.dry_run === 'true';

    if (!contas || !Array.isArray(contas) || contas.length === 0) {
      res.status(400).json({ erro: 'É necessário enviar um array de contas' });
      return;
    }

    // Validar campos obrigatórios em cada conta
    const invalidas = contas
      .map((c, i) => {
        const erros = [];
        if (!c.valor_documento && !c.valor) erros.push('valor_documento obrigatório');
        if (!c.data_vencimento) erros.push('data_vencimento obrigatório');
        if (erros.length) return { linha: i + 1, erros };
        return null;
      })
      .filter(Boolean);

    if (invalidas.length > 0) {
      res.status(400).json({ erro: 'Contas com campos inválidos', detalhes: invalidas });
      return;
    }

    const resultado = await omieService.criarContasPorLote(contas, { dryRun });

    if (resultado.dry_run) {
      res.status(200).json({
        dry_run: true,
        mensagem: `Simulação de ${resultado.total} conta(s). Nenhum dado foi enviado ao Omie.`,
        lote_id: resultado.lote_id,
        total: resultado.total,
        contas_formatadas: resultado.contas_formatadas
      });
      return;
    }

    if (resultado.sucesso) {
      res.status(201).json({
        mensagem: 'Contas criadas no Omie com sucesso',
        dados: resultado.dados
      });
    } else {
      res.status(400).json({
        erro: 'Falha ao criar contas em lote no Omie',
        detalhes: resultado.erro
      });
    }
  } catch (erro) {
    res.status(500).json({
      erro: 'Erro interno ao processar requisição',
      detalhes: erro.message
    });
  }
};

// Projetos
exports.listarProjetos = async (req, res) => {
  try {
    const resultado = await omieProjetosService.listarProjetos(req.query);
    
    if (resultado.sucesso) {
      res.json({
        mensagem: 'Projetos listados com sucesso',
        dados: resultado.dados
      });
    } else {
      res.status(400).json({
        erro: 'Falha ao listar projetos',
        detalhes: resultado.erro
      });
    }
  } catch (erro) {
    res.status(500).json({
      erro: 'Erro interno ao processar requisição',
      detalhes: erro.message
    });
  }
};

exports.consultarProjeto = async (req, res) => {
  try {
    const { codigo, codInt } = req.query;
    const resultado = await omieProjetosService.consultarProjeto(codigo, codInt);
    
    if (resultado.sucesso) {
      res.json({
        mensagem: 'Projeto consultado com sucesso',
        dados: resultado.dados
      });
    } else {
      res.status(400).json({
        erro: 'Falha ao consultar projeto',
        detalhes: resultado.erro
      });
    }
  } catch (erro) {
    res.status(500).json({
      erro: 'Erro interno ao processar requisição',
      detalhes: erro.message
    });
  }
};

exports.incluirProjeto = async (req, res) => {
  try {
    const resultado = await omieProjetosService.incluirProjeto(req.body);
    
    if (resultado.sucesso) {
      res.status(201).json({
        mensagem: 'Projeto incluído no Omie com sucesso',
        dados: resultado.dados
      });
    } else {
      res.status(400).json({
        erro: 'Falha ao incluir projeto',
        detalhes: resultado.erro
      });
    }
  } catch (erro) {
    res.status(500).json({
      erro: 'Erro interno ao processar requisição',
      detalhes: erro.message
    });
  }
};

exports.alterarProjeto = async (req, res) => {
  try {
    const resultado = await omieProjetosService.alterarProjeto(req.body);
    
    if (resultado.sucesso) {
      res.json({
        mensagem: 'Projeto alterado com sucesso',
        dados: resultado.dados
      });
    } else {
      res.status(400).json({
        erro: 'Falha ao alterar projeto',
        detalhes: resultado.erro
      });
    }
  } catch (erro) {
    res.status(500).json({
      erro: 'Erro interno ao processar requisição',
      detalhes: erro.message
    });
  }
};

exports.excluirProjeto = async (req, res) => {
  try {
    const { codigo, codInt } = req.query;
    const resultado = await omieProjetosService.excluirProjeto(codigo, codInt);
    
    if (resultado.sucesso) {
      res.json({
        mensagem: 'Projeto excluído com sucesso',
        dados: resultado.dados
      });
    } else {
      res.status(400).json({
        erro: 'Falha ao excluir projeto',
        detalhes: resultado.erro
      });
    }
  } catch (erro) {
    res.status(500).json({
      erro: 'Erro interno ao processar requisição',
      detalhes: erro.message
    });
  }
};

// Clientes
exports.listarClientes = async (req, res) => {
  try {
    const resultado = await omieClientesService.listarClientesResumido(req.query);
    
    if (resultado.sucesso) {
      res.json({
        mensagem: 'Clientes listados com sucesso',
        dados: resultado.dados
      });
    } else {
      res.status(400).json({
        erro: 'Falha ao listar clientes',
        detalhes: resultado.erro
      });
    }
  } catch (erro) {
    res.status(500).json({
      erro: 'Erro interno ao processar requisição',
      detalhes: erro.message
    });
  }
};

exports.consultarCliente = async (req, res) => {
  try {
    const { codigo, codigoIntegracao } = req.query;
    const resultado = await omieClientesService.consultarCliente(codigo, codigoIntegracao);
    
    if (resultado.sucesso) {
      res.json({
        mensagem: 'Cliente consultado com sucesso',
        dados: resultado.dados
      });
    } else {
      res.status(400).json({
        erro: 'Falha ao consultar cliente',
        detalhes: resultado.erro
      });
    }
  } catch (erro) {
    res.status(500).json({
      erro: 'Erro interno ao processar requisição',
      detalhes: erro.message
    });
  }
};