const request = require('supertest');
const app = require('../src/app');

// ──────────────────────────────────────────────────────────
// Rotas de Contratos
// ──────────────────────────────────────────────────────────
describe('GET /api/contratos', () => {
  test('retorna 200 com array de contratos', async () => {
    const res = await request(app).get('/api/contratos');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('contratos');
    expect(Array.isArray(res.body.contratos)).toBe(true);
  });
});

describe('POST /api/contratos', () => {
  let contratoId;

  afterAll(async () => {
    if (contratoId) await request(app).delete(`/api/contratos/${contratoId}`);
  });

  test('cria contrato com dados válidos', async () => {
    const res = await request(app)
      .post('/api/contratos')
      .send({
        nome_cliente: 'Teste Jest',
        volume_gb: 100,
        status: 'ativo',
        regiao: 'United States',
      });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    contratoId = res.body.id;
  });

  test('retorna 400 sem nome_cliente', async () => {
    const res = await request(app)
      .post('/api/contratos')
      .send({ volume_gb: 100, status: 'ativo', regiao: 'United States' });
    expect(res.status).toBe(400);
  });

  test('retorna 400 sem volume_gb', async () => {
    const res = await request(app)
      .post('/api/contratos')
      .send({ nome_cliente: 'X', status: 'ativo', regiao: 'United States' });
    expect(res.status).toBe(400);
  });
});

// ──────────────────────────────────────────────────────────
// Rotas de Custos Mensais
// ──────────────────────────────────────────────────────────
describe('GET /api/custos', () => {
  test('retorna 200', async () => {
    const res = await request(app).get('/api/custos');
    expect(res.status).toBe(200);
  });
});

describe('POST /api/custos', () => {
  // Usa timestamp para garantir mes_referencia único a cada execução
  const mesUnico = `9999-${String(Date.now()).slice(-2).padStart(2, '0')}`;
  let custoId;

  afterAll(async () => {
    if (custoId) await request(app).delete(`/api/custos/${custoId}`);
  });

  test('cria custo com dados válidos', async () => {
    const res = await request(app)
      .post('/api/custos')
      .send({
        mes_referencia: mesUnico,
        descricao: 'Backblaze Jest Test',
        valor_total: 1500.00,
        regiao: 'United States',
        data_vencimento: '31/12/2099',
      });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    custoId = res.body.id;
  });

  test('retorna 400 sem mes_referencia', async () => {
    const res = await request(app)
      .post('/api/custos')
      .send({ descricao: 'Teste', valor_total: 100, data_vencimento: '01/01/2025' });
    expect(res.status).toBe(400);
  });

  test('retorna 400 sem valor_total', async () => {
    const res = await request(app)
      .post('/api/custos')
      .send({ mes_referencia: '2025-11', descricao: 'Teste', data_vencimento: '01/01/2025' });
    expect(res.status).toBe(400);
  });

  test('retorna 400 sem data_vencimento', async () => {
    const res = await request(app)
      .post('/api/custos')
      .send({ mes_referencia: '2025-10', descricao: 'Teste', valor_total: 100 });
    expect(res.status).toBe(400);
  });
});

// ──────────────────────────────────────────────────────────
// Dry-run do lote avulso
// ──────────────────────────────────────────────────────────
describe('POST /api/omie/conta-pagar/lote?dry_run=true', () => {
  test('retorna preview sem enviar ao Omie', async () => {
    const res = await request(app)
      .post('/api/omie/conta-pagar/lote?dry_run=true')
      .send({
        contas: [
          {
            valor_documento: 500,
            data_vencimento: '31/03/2025',
            codigo_categoria: '2.13.85',
            codigo_cliente_fornecedor: '12345',
          },
          {
            valor_documento: 300,
            data_vencimento: '31/03/2025',
            codigo_categoria: '2.13.85',
            codigo_cliente_fornecedor: '67890',
          },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.dry_run).toBe(true);
    expect(res.body.total).toBe(2);
    expect(res.body.contas_formatadas).toHaveLength(2);
  });

  test('retorna 400 com array vazio', async () => {
    const res = await request(app)
      .post('/api/omie/conta-pagar/lote?dry_run=true')
      .send({ contas: [] });
    expect(res.status).toBe(400);
  });

  test('retorna 400 sem body', async () => {
    const res = await request(app)
      .post('/api/omie/conta-pagar/lote?dry_run=true')
      .send({});
    expect(res.status).toBe(400);
  });

  test('retorna 400 com conta sem data_vencimento', async () => {
    const res = await request(app)
      .post('/api/omie/conta-pagar/lote?dry_run=true')
      .send({
        contas: [{ valor_documento: 100 }],
      });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('detalhes');
  });
});

// ──────────────────────────────────────────────────────────
// Rota inexistente
// ──────────────────────────────────────────────────────────
describe('Rota inexistente', () => {
  test('retorna 404', async () => {
    const res = await request(app).get('/api/nao-existe');
    expect(res.status).toBe(404);
  });
});
