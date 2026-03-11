const express = require('express');
const bodyParser = require('body-parser');
const contratoRoutes = require('./routes/contratoRoutes');
const omieRoutes = require('./routes/omieRoutes');
const projetoCacheRoutes = require('./routes/projetoCacheRoutes');
const clienteCacheRoutes = require('./routes/clienteCacheRoutes');
const custoMensalRoutes = require('./routes/custoMensalRoutes');
const rateioRoutes = require('./routes/rateioRoutes');
const cors = require('cors');

const app = express();

app.use(bodyParser.json());

app.use(cors({}));
app.use('/api', contratoRoutes);
app.use('/api', omieRoutes);
app.use('/api', projetoCacheRoutes);
app.use('/api', clienteCacheRoutes);
app.use('/api', custoMensalRoutes);
app.use('/api', rateioRoutes);

module.exports = app;