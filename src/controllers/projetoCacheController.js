const ProjetoCache = require('../models/ProjetoCache');
const OmieProjetosService = require('../services/omie/OmieProjetosService');

const omieProjetosService = new OmieProjetosService();

exports.listarProjetosCache = (req, res) => {
  ProjetoCache.listarTodos((err, rows) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.json({ projetos: rows });
  });
};

exports.buscarProjetoCache = (req, res) => {
  const { codigo } = req.params;

  ProjetoCache.buscarPorCodigo(codigo, (err, row) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ erro: 'Projeto não encontrado no cache' });
      return;
    }
    res.json({ projeto: row });
  });
};

exports.sincronizarProjetos = async (req, res) => {
  try {
    const resultado = await omieProjetosService.sincronizarProjetos();
    
    if (resultado.sucesso) {
      res.json({
        mensagem: 'Projetos sincronizados com sucesso',
        total_sincronizado: resultado.total_sincronizado,
        total_projetos: resultado.total_projetos
      });
    } else {
      res.status(400).json({
        erro: 'Falha ao sincronizar projetos',
        detalhes: resultado.erro
      });
    }
  } catch (erro) {
    res.status(500).json({
      erro: 'Erro interno ao sincronizar projetos',
      detalhes: erro.message
    });
  }
};

exports.infoCache = (req, res) => {
  ProjetoCache.contarProjetos((err, info) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.json({
      total_projetos: info.total,
      ultima_atualizacao: info.ultima_atualizacao
    });
  });
};

exports.limparCache = (req, res) => {
  ProjetoCache.limparCache((err) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.json({ mensagem: 'Cache limpo com sucesso' });
  });
};