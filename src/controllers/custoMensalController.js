const CustoMensal = require('../models/CustoMensal');

exports.criar = (req, res) => {
  const { mes_referencia, descricao, valor_total, regiao, data_vencimento } = req.body;
  console.log("🚀 ~ data_vencimento:", data_vencimento)
  console.log("🚀 ~ regiao:", regiao)
  console.log("🚀 ~ valor_total:", valor_total)
  console.log("🚀 ~ descricao:", descricao)
  console.log("🚀 ~ mes_referencia:", mes_referencia)

  if (!mes_referencia || !valor_total) {
    res.status(400).json({ erro: 'Mês de referência e valor total são obrigatórios' });
    return;
  }

  if (!data_vencimento) {
    res.status(400).json({ erro: 'Data do vencimento é obrigatória' });
    return;
  }

  CustoMensal.criar(req.body, function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        res.status(400).json({ erro: 'Já existe um custo cadastrado para este mês' });
      } else {
        res.status(500).json({ erro: err.message });
      }
      return;
    }
    res.status(201).json({
      mensagem: 'Custo mensal criado com sucesso',
      id: this.lastID
    });
  });
};

exports.listarTodos = (req, res) => {
  CustoMensal.listarTodos((err, rows) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.json({ custos: rows });
  });
};

exports.buscarPorId = (req, res) => {
  const { id } = req.params;

  CustoMensal.buscarPorId(id, (err, row) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ erro: 'Custo mensal não encontrado' });
      return;
    }
    res.json({ custo: row });
  });
};

exports.atualizar = (req, res) => {
  const { id } = req.params;

  CustoMensal.buscarPorId(id, (err, custo) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    if (!custo) {
      res.status(404).json({ erro: 'Custo mensal não encontrado' });
      return;
    }
    if (custo.status === 'rateado') {
      res.status(400).json({ erro: 'Não é possível alterar um custo já rateado' });
      return;
    }

    CustoMensal.atualizar(id, req.body, function(err) {
      if (err) {
        res.status(500).json({ erro: err.message });
        return;
      }
      res.json({ mensagem: 'Custo mensal atualizado com sucesso' });
    });
  });
};

exports.deletar = (req, res) => {
  
  const { id } = req.params;
  console.log("✅ ~ Deletando Custo Mensal: ", id);

  CustoMensal.buscarPorId(id, (err, custo) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    if (!custo) {
      res.status(404).json({ erro: 'Custo mensal não encontrado' });
      return;
    }
    if (custo.status === 'rateado') {
      res.status(400).json({ erro: 'Não é possível excluir um custo já rateado' });
      return;
    }

    CustoMensal.deletar(id, function(err) {
      if (err) {
        res.status(500).json({ erro: err.message });
        return;
      }
      res.json({ mensagem: 'Custo mensal removido com sucesso' });
    });
  });
};