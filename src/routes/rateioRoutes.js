const express = require('express');
const router = express.Router();
const rateioController = require('../controllers/rateioController');

router.get('/rateios/preview/:custo_mensal_id', rateioController.preview);
router.post('/rateios/efetivar/:custo_mensal_id', rateioController.efetivar);
router.post('/rateios/enviar-omie/:custo_mensal_id', rateioController.enviarLoteOmie);
router.get('/rateios/custo/:custo_mensal_id', rateioController.listarPorCusto);
router.get('/rateios/contrato/:contrato_id', rateioController.listarPorContrato);
router.delete('/rateios/custo/:custo_mensal_id', rateioController.deletar);

module.exports = router;