const express = require('express');
const router = express.Router();
const contratoController = require('../controllers/contratoController');

router.get('/contratos', contratoController.listarTodos);
router.get('/contratos/regiao/:regiao', contratoController.listarPorRegiao);
router.get('/contratos/:id', contratoController.buscarPorId);
router.post('/contratos', contratoController.criar);
router.put('/contratos/:id', contratoController.atualizar);
router.delete('/contratos/:id', contratoController.deletar);

module.exports = router;