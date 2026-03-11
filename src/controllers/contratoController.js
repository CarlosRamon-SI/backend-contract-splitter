const Contrato = require('../models/Contrato');

exports.listarTodos = (req, res) => {
  Contrato.listarTodos((err, rows) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.json({ contratos: rows });
  });
};

exports.listarPorRegiao = (req, res) => {
  const { regiao } = req.params;

  if (regiao !== 'United States' && regiao !== 'Europe') {
    res.status(400).json({ erro: 'Região deve ser "United States" ou "Europe"' });
    return;
  }

  Contrato.listarPorRegiao(regiao, (err, rows) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.json({ contratos: rows });
  });
};

exports.buscarPorId = (req, res) => {
  const { id } = req.params;
  
  Contrato.buscarPorId(id, (err, row) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ erro: 'Contrato não encontrado' });
      return;
    }
    res.json({ contrato: row });
  });
};

exports.criar = (req, res) => {
  console.log(req.body);
  const { nome_cliente, volume_gb, status, projeto_id, regiao } = req.body;

  if (!nome_cliente || !volume_gb) {
    res.status(400).json({ erro: 'Nome do cliente e volume são obrigatórios' });
    return;
  }

  if (regiao && regiao !== 'United States' && regiao !== 'Europe') {
    res.status(400).json({ erro: 'Região deve ser "United States" ou "Europe"' });
    return;
  }

  Contrato.criar(req.body, function(err) {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.status(201).json({
      mensagem: 'Contrato criado com sucesso',
      id: this.lastID
    });
  });
};

exports.atualizar = (req, res) => {
  const { id } = req.params;
  const { status, regiao } = req.body;

  if (status !== undefined && status !== 'ativo' && status !== 'inativo') {
    res.status(400).json({ erro: 'Status deve ser "ativo" ou "inativo"' });
    return;
  }

  if (regiao !== undefined && regiao !== 'United States' && regiao !== 'Europe') {
    res.status(400).json({ erro: 'Região deve ser "United States" ou "Europe"' });
    return;
  }

  Contrato.atualizar(id, req.body, function(err) {
    if (err) {
      if (err.message === 'Nenhum campo para atualizar') {
        res.status(400).json({ erro: err.message });
        return;
      }
      res.status(500).json({ erro: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ erro: 'Contrato não encontrado' });
      return;
    }
    res.json({ mensagem: 'Contrato atualizado com sucesso' });
  });
};

exports.deletar = (req, res) => {
  const { id } = req.params;

  Contrato.deletar(id, function(err) {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ erro: 'Contrato não encontrado' });
      return;
    }
    res.json({ mensagem: 'Contrato removido com sucesso' });
  });
};