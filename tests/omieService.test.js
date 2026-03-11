const OmieService = require('../src/services/omie/OmieService');

describe('OmieService.montarContaPagar', () => {
  const service = new OmieService();

  test('mapeia todos os campos obrigatórios', () => {
    const dados = {
      valor_documento: 150.00,
      data_vencimento: '31/03/2025',
      codigo_categoria: '2.13.85',
      codigo_tipo_documento: 'CRC',
    };

    const conta = service.montarContaPagar(dados);

    expect(conta.valor_documento).toBe(150.00);
    expect(conta.data_vencimento).toBe('31/03/2025');
    expect(conta.data_previsao).toBe('31/03/2025'); // espelhado
    expect(conta.codigo_categoria).toBe('2.13.85');
    expect(conta.codigo_tipo_documento).toBe('CRC');
  });

  test('usa fornecedor padrão quando codigo_cliente_fornecedor não informado', () => {
    const conta = service.montarContaPagar({ valor_documento: 10, data_vencimento: '01/01/2025' });
    expect(conta.codigo_cliente_fornecedor).toBeDefined();
    expect(conta.codigo_cliente_fornecedor).not.toBeNull();
  });

  test('usa codigo_cliente_fornecedor informado quando presente', () => {
    const conta = service.montarContaPagar({
      valor_documento: 10,
      data_vencimento: '01/01/2025',
      codigo_cliente_fornecedor: 99999,
    });
    expect(conta.codigo_cliente_fornecedor).toBe(99999);
  });

  test('preserva codigo_lancamento_integracao', () => {
    const conta = service.montarContaPagar({
      codigo_lancamento_integracao: 'RATEIO_1_2',
      valor_documento: 10,
      data_vencimento: '01/01/2025',
    });
    expect(conta.codigo_lancamento_integracao).toBe('RATEIO_1_2');
  });

  test('data_previsao espelha data_vencimento', () => {
    const conta = service.montarContaPagar({ valor_documento: 10, data_vencimento: '15/06/2025' });
    expect(conta.data_previsao).toBe(conta.data_vencimento);
  });
});

describe('OmieService.criarContasPorLote (dry-run)', () => {
  const service = new OmieService();

  test('dry_run retorna contas formatadas sem chamar a API', async () => {
    const contas = [
      { valor_documento: 100, data_vencimento: '01/01/2025', codigo_categoria: '2.13.85' },
      { valor_documento: 200, data_vencimento: '01/01/2025', codigo_categoria: '2.13.85' },
    ];

    const resultado = await service.criarContasPorLote(contas, { dryRun: true });

    expect(resultado.sucesso).toBe(true);
    expect(resultado.dry_run).toBe(true);
    expect(resultado.total).toBe(2);
    expect(resultado.contas_formatadas).toHaveLength(2);
    expect(resultado.lote_id).toBeDefined();
  });

  test('dry_run não lança erro de rede', async () => {
    const contas = [{ valor_documento: 50, data_vencimento: '01/01/2025' }];
    await expect(
      service.criarContasPorLote(contas, { dryRun: true })
    ).resolves.not.toThrow();
  });
});
