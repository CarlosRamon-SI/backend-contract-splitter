const RateioService = require('../services/RateioService');
const Rateio = require('../models/Rateio');

const rateioService = new RateioService();

exports.preview = async (req, res) => {
  try {
    const { custo_mensal_id } = req.params;
    const resultado = await rateioService.previewRateio(custo_mensal_id);
    res.json(resultado);
  } catch (erro) {
    res.status(400).json({ erro: erro.message });
  }
};

exports.efetivar = async (req, res) => {
  try {
    const { custo_mensal_id } = req.params;
    const resultado = await rateioService.efetivarRateio(custo_mensal_id);
    res.json(resultado);
  } catch (erro) {
    res.status(400).json({ erro: erro.message });
  }
};

exports.enviarOmie = async (req, res) => {
  try {
    const { custo_mensal_id } = req.params;
    const { data_vencimento } = req.body;

    if (!data_vencimento) {
      res.status(400).json({ erro: 'Data de vencimento é obrigatória' });
      return;
    }
    
    const resultado = await rateioService.enviarParaOmie(custo_mensal_id, data_vencimento);
    res.json(resultado);
  } catch (erro) {
    res.status(400).json({ erro: erro.message });
  }
};

exports.enviarLoteOmie = async (req, res) => {
  try {
    const { custo_mensal_id } = req.params;
    const { data_vencimento } = req.body;
    const dryRun = req.query.dry_run === 'true';

    if (!data_vencimento) {
      res.status(400).json({ erro: 'Data de vencimento é obrigatória' });
      return;
    }

    const resultado = await rateioService.enviarLoteParaOmie(custo_mensal_id, data_vencimento, { dryRun });
    res.json(resultado);
  } catch (erro) {
    res.status(400).json({ erro: erro.message });
  }
};

exports.listarPorCusto = (req, res) => {
  const { custo_mensal_id } = req.params;

  Rateio.listarPorCusto(custo_mensal_id, (err, rows) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.json({ rateios: rows });
  });
};

exports.listarPorContrato = (req, res) => {
  const { contrato_id } = req.params;

  Rateio.listarPorContrato(contrato_id, (err, rows) => {
    if (err) {
      res.status(500).json({ erro: err.message });
      return;
    }
    res.json({ rateios: rows });
  });
};

exports.deletar = async (req, res) => {
  try {
    const { custo_mensal_id, rateio_id } = req.params;
    const resultado = await rateioService.deletarRateio(custo_mensal_id, rateio_id);
    res.json(resultado);
  } catch (erro) {
    res.status(400).json({ erro: erro.message });
  }
};

exports.deletarTodos = async (req, res) => {
  try {
    const { custo_mensal_id } = req.params;
    const resultado = await rateioService.deletarRateio(custo_mensal_id);
    res.json(resultado);
  } catch (erro) {
    res.status(400).json({ erro: erro.message });
  }
};