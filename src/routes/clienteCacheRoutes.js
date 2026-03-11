const express = require('express');
const router = express.Router();
const clienteCacheController = require('../controllers/clienteCacheController');

router.get('/clientes-cache', clienteCacheController.listarClientesCache);
router.get('/clientes-cache/buscar', clienteCacheController.buscarClientesPorNome);
router.get('/clientes-cache/:codigo', clienteCacheController.buscarClienteCache);
router.post('/clientes-cache/sincronizar', clienteCacheController.sincronizarClientes);
router.get('/clientes-cache/info', clienteCacheController.infoCache);
router.delete('/clientes-cache', clienteCacheController.limparCache);

module.exports = router;