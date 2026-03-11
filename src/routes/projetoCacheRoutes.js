const express = require('express');
const router = express.Router();
const projetoCacheController = require('../controllers/projetoCacheController');

router.get('/projetos-cache', projetoCacheController.listarProjetosCache);
router.get('/projetos-cache/:codigo', projetoCacheController.buscarProjetoCache);
router.post('/projetos-cache/sincronizar', projetoCacheController.sincronizarProjetos);
router.get('/projetos-cache/info', projetoCacheController.infoCache);
router.delete('/projetos-cache', projetoCacheController.limparCache);

module.exports = router;