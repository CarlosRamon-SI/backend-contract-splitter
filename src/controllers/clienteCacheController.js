const ClienteCache = require('../models/ClienteCache');
const OmieClientesService = require('../services/omie/OmieClientesService');

const omieClientesService = new OmieClientesService();

exports.listarClientesCache = (req, res) => {
  ClienteCache.listarTodos((err, rows) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.json({ clientes: rows });
  });
};

exports.buscarClienteCache = (req, res) => {
  const { codigo } = req.params;

  ClienteCache.buscarPorCodigo(codigo, (err, row) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ erro: 'Cliente não encontrado no cache' });
      return;
    }
    res.json({ cliente: row });
  });
};

exports.buscarClientesPorNome = (req, res) => {
  const { nome } = req.query;

  if (!nome || nome.length < 2) {
    res.status(400).json({ erro: 'Nome deve ter pelo menos 2 caracteres' });
    return;
  }

  ClienteCache.buscarPorNome(nome, (err, rows) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.json({ clientes: rows });
  });
};

exports.sincronizarClientes = async (req, res) => {
  try {
    const resultado = await omieClientesService.sincronizarClientes();
    
    if (resultado.sucesso) {
      res.json({
        mensagem: 'Clientes sincronizados com sucesso',
        total_sincronizado: resultado.total_sincronizado,
        total_clientes: resultado.total_clientes
      });
    } else {
      res.status(400).json({
        erro: 'Falha ao sincronizar clientes',
        detalhes: resultado.erro
      });
    }
  } catch (erro) {
    res.status(500).json({
      erro: 'Erro interno ao sincronizar clientes',
      detalhes: erro.message
    });
  }
};

exports.infoCache = (req, res) => {
  ClienteCache.contarClientes((err, info) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.json({
      total_clientes: info.total,
      ultima_atualizacao: info.ultima_atualizacao
    });
  });
};

exports.limparCache = (req, res) => {
  ClienteCache.limparCache((err) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.json({ mensagem: 'Cache de clientes limpo com sucesso' });
  });
};