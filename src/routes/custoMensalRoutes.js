const express = require('express');
const router = express.Router();
const custoMensalController = require('../controllers/custoMensalController');

router.get('/custos', custoMensalController.listarTodos);
router.get('/custos/:id', custoMensalController.buscarPorId);
router.post('/custos', custoMensalController.criar);
router.put('/custos/:id', custoMensalController.atualizar);
router.delete('/custos/:id', custoMensalController.deletar);

module.exports = router;