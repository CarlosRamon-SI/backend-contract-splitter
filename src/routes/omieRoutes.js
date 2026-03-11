const express = require('express');
const router = express.Router();
const omieController = require('../controllers/omieController');

// Rotas de Contas a Pagar
router.post('/omie/conta-pagar', omieController.criarContaPagar);
router.post('/omie/conta-pagar/lote', omieController.criarContasPorLote);

// Rotas de Projetos
router.get('/omie/projetos', omieController.listarProjetos);
router.get('/omie/projeto', omieController.consultarProjeto);
router.post('/omie/projeto', omieController.incluirProjeto);
router.put('/omie/projeto', omieController.alterarProjeto);
router.delete('/omie/projeto', omieController.excluirProjeto);

// Rotas de Clientes
router.get('/omie/clientes', omieController.listarClientes);
router.get('/omie/cliente', omieController.consultarCliente);

module.exports = router;