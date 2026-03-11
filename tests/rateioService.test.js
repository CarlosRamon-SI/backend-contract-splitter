const RateioService = require('../src/services/RateioService');

// calcularRateio é uma função síncrona pura — não precisa de banco
const service = new RateioService();

describe('RateioService.calcularRateio', () => {
  const contratosBase = [
    { id: 1, nome_cliente: 'Cliente A', volume_gb: 100, status: 'ativo', regiao: 'United States' },
    { id: 2, nome_cliente: 'Cliente B', volume_gb: 300, status: 'ativo', regiao: 'United States' },
    { id: 3, nome_cliente: 'Cliente C', volume_gb: 100, status: 'ativo', regiao: 'United States' },
  ];

  test('distribui o valor proporcionalmente ao volume', () => {
    const rateios = service.calcularRateio(1, 1000, contratosBase, 'United States');
    expect(rateios).toHaveLength(3);

    const a = rateios.find(r => r.contrato_id === 1);
    const b = rateios.find(r => r.contrato_id === 2);
    const c = rateios.find(r => r.contrato_id === 3);

    // Volume total = 500; A=100(20%), B=300(60%), C=100(20%)
    expect(a.percentual).toBeCloseTo(20, 2);
    expect(b.percentual).toBeCloseTo(60, 2);
    expect(c.percentual).toBeCloseTo(20, 2);

    expect(a.valor_rateado).toBeCloseTo(200, 2);
    expect(b.valor_rateado).toBeCloseTo(600, 2);
    expect(c.valor_rateado).toBeCloseTo(200, 2);
  });

  test('a soma dos valores rateados é igual ao valor total', () => {
    const valorTotal = 999.99;
    const rateios = service.calcularRateio(1, valorTotal, contratosBase, 'United States');
    const soma = rateios.reduce((acc, r) => acc + r.valor_rateado, 0);
    expect(soma).toBeCloseTo(valorTotal, 2);
  });

  test('ignora contratos inativos', () => {
    const contratos = [
      ...contratosBase,
      { id: 4, nome_cliente: 'Inativo', volume_gb: 9999, status: 'inativo', regiao: 'United States' },
    ];
    const rateios = service.calcularRateio(1, 1000, contratos, 'United States');
    expect(rateios.every(r => r.contrato_id !== 4)).toBe(true);
    expect(rateios).toHaveLength(3);
  });

  test('ignora contratos de outra região', () => {
    const contratos = [
      ...contratosBase,
      { id: 5, nome_cliente: 'EU Client', volume_gb: 9999, status: 'ativo', regiao: 'Europe' },
    ];
    const rateios = service.calcularRateio(1, 1000, contratos, 'United States');
    expect(rateios.every(r => r.contrato_id !== 5)).toBe(true);
    expect(rateios).toHaveLength(3);
  });

  test('lança erro quando não há contratos ativos na região', () => {
    expect(() =>
      service.calcularRateio(1, 1000, contratosBase, 'Europe')
    ).toThrow('Nenhum contrato ativo encontrado para a região Europe');
  });

  test('lança erro quando volume total é zero', () => {
    const contratos = [
      { id: 1, nome_cliente: 'Zero', volume_gb: 0, status: 'ativo', regiao: 'United States' },
    ];
    expect(() =>
      service.calcularRateio(1, 1000, contratos, 'United States')
    ).toThrow('Volume total dos contratos é zero');
  });

  test('contrato único recebe 100% do valor', () => {
    const contratos = [
      { id: 1, nome_cliente: 'Único', volume_gb: 500, status: 'ativo', regiao: 'United States' },
    ];
    const rateios = service.calcularRateio(1, 1234.56, contratos, 'United States');
    expect(rateios).toHaveLength(1);
    expect(rateios[0].percentual).toBeCloseTo(100, 2);
    expect(rateios[0].valor_rateado).toBeCloseTo(1234.56, 2);
  });

  test('ajusta diferença de centavos no maior contrato', () => {
    // 3 contratos iguais, valor não divisível por 3
    const contratos = [
      { id: 1, nome_cliente: 'A', volume_gb: 100, status: 'ativo', regiao: 'United States' },
      { id: 2, nome_cliente: 'B', volume_gb: 100, status: 'ativo', regiao: 'United States' },
      { id: 3, nome_cliente: 'C', volume_gb: 100, status: 'ativo', regiao: 'United States' },
    ];
    const rateios = service.calcularRateio(1, 10, contratos, 'United States');
    const soma = rateios.reduce((acc, r) => acc + r.valor_rateado, 0);
    expect(soma).toBeCloseTo(10, 2);
  });
});
