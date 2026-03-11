const Contrato = require("../models/Contrato");
const CustoMensal = require("../models/CustoMensal");
const Rateio = require("../models/Rateio");
const OmieService = require("./omie/OmieService");

class RateioService {
  constructor() {
    this.omieService = new OmieService();
  }

  /**
   * Calcula o rateio baseado no volume contratado e região
   */
  calcularRateio(custoMensalId, valorTotal, contratos, regiao) {
    // Filtrar apenas contratos ativos DA REGIÃO ESPECÍFICA
    const contratosAtivos = contratos.filter(
      (c) => c.status === "ativo" && c.regiao === regiao
    );

    if (contratosAtivos.length === 0) {
      throw new Error(
        `Nenhum contrato ativo encontrado para a região ${regiao}`
      );
    }

    // Calcular volume total
    const volumeTotal = contratosAtivos.reduce(
      (acc, c) => acc + c.volume_gb,
      0
    );

    if (volumeTotal === 0) {
      throw new Error("Volume total dos contratos é zero");
    }

    // Calcular rateio para cada contrato
    const rateios = contratosAtivos.map((contrato) => {
      const percentual = (contrato.volume_gb / volumeTotal) * 100;
      const valorRateado = (valorTotal * contrato.volume_gb) / volumeTotal;

      return {
        custo_mensal_id: custoMensalId,
        contrato_id: contrato.id,
        nome_cliente: contrato.nome_cliente,
        volume_gb: contrato.volume_gb,
        percentual: parseFloat(percentual.toFixed(4)),
        valor_rateado: parseFloat(valorRateado.toFixed(2)),
        regiao: contrato.regiao,
      };
    });

    // Ajustar possíveis diferenças de centavos
    const totalRateado = rateios.reduce((acc, r) => acc + r.valor_rateado, 0);
    const diferenca = parseFloat((valorTotal - totalRateado).toFixed(2));

    if (diferenca !== 0) {
      // Adicionar diferença ao maior contrato
      const maiorRateio = rateios.reduce((prev, current) =>
        prev.valor_rateado > current.valor_rateado ? prev : current
      );
      maiorRateio.valor_rateado = parseFloat(
        (maiorRateio.valor_rateado + diferenca).toFixed(2)
      );
    }

    return rateios;
  }

  /**
   * Preview do rateio (não salva)
   */
  async previewRateio(custoMensalId) {
    return new Promise((resolve, reject) => {
      // Buscar custo mensal
      CustoMensal.buscarPorId(custoMensalId, (err, custo) => {
        if (err) return reject(err);
        if (!custo) return reject(new Error("Custo mensal não encontrado"));

        const regiao = custo.regiao || "United States";

        // Buscar contratos
        Contrato.listarTodos((err, contratos) => {
          if (err) return reject(err);

          try {
            // Filtrar contratos da região
            const contratosDaRegiao = contratos.filter(
              (c) => c.regiao === regiao
            );
            const contratosAtivosDaRegiao = contratosDaRegiao.filter(
              (c) => c.status === "ativo"
            );

            const rateios = this.calcularRateio(
              custoMensalId,
              custo.valor_total,
              contratos,
              regiao
            );

            const resumo = {
              custo: custo,
              regiao: regiao,
              total_contratos: contratosDaRegiao.length,
              contratos_ativos: contratosAtivosDaRegiao.length,
              volume_total: contratosAtivosDaRegiao.reduce(
                (acc, c) => acc + c.volume_gb,
                0
              ),
              rateios: rateios,
            };

            resolve(resumo);
          } catch (error) {
            reject(error);
          }
        });
      });
    });
  }

  /**
   * Efetiva o rateio (salva no banco)
   */
  async efetivarRateio(custoMensalId) {
    return new Promise(async (resolve, reject) => {
      try {
        // Verificar se já foi rateado
        CustoMensal.buscarPorId(custoMensalId, async (err, custo) => {
          if (err) return reject(err);
          if (!custo) return reject(new Error("Custo mensal não encontrado"));
          if (custo.status === "rateado") {
            return reject(new Error("Este custo já foi rateado"));
          }

          // Calcular rateio
          const preview = await this.previewRateio(custoMensalId);

          // Salvar rateios
          Rateio.criarLote(preview.rateios, (err, salvos) => {
            if (err) return reject(err);

            // Atualizar status do custo
            CustoMensal.atualizarStatus(custoMensalId, "rateado", (err) => {
              if (err) return reject(err);

              resolve({
                sucesso: true,
                regiao: preview.regiao,
                total_rateios: salvos,
                mensagem: `Rateio efetivado com sucesso para a região ${preview.regiao}`,
              });
            });
          });
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Envia rateios para o Omie como contas a pagar
   */
  async enviarParaOmie(custoMensalId, dataVencimento) {
    return new Promise((resolve, reject) => {
      // Buscar rateios
      Rateio.listarPorCusto(custoMensalId, async (err, rateios) => {
        if (err) return reject(err);
        if (rateios.length === 0) {
          return reject(new Error("Nenhum rateio encontrado"));
        }

        // Usa a data de vencimento do custo se não for fornecida
        const dataVencimentoFinal = dataVencimento || custo.data_vencimento;

        if (!dataVencimentoFinal) {
          return reject(new Error("Data de vencimento não informada"));
        }

        // Buscar custo mensal
        CustoMensal.buscarPorId(custoMensalId, async (err, custo) => {
          if (err) return reject(err);
          const resultados = [];

          for (const rateio of rateios) {
            try {
              // Montar dados da conta a pagar
              const contaPagar = {
                codigo_lancamento_integracao: `RATEIO_${custoMensalId}_${rateio.contrato_id}`,
                valor_documento: rateio.valor_rateado,
                data_vencimento: dataVencimentoFinal,
                codigo_categoria: "2.13.85",
                observacao: `Rateio BackBlaze ${
                  custo.regiao || "United States"
                } - ${custo.mes_referencia} (${
                  custo.descricao || ""
                }): ${rateio.percentual.toFixed(2)}% of ${custo.valor_total}`,
                codigo_projeto: rateio.projeto_id,
                codigo_tipo_documento: "CRC",
              };

              // Enviar para Omie
              const resultado = await this.omieService.criarContaPagar(
                contaPagar
              );

              if (resultado.sucesso) {
                // Atualizar rateio com ID do Omie
                const omieId = resultado.dados.codigo_lancamento_omie;
                Rateio.atualizarStatusOmie(
                  rateio.id,
                  omieId,
                  "enviado_omie",
                  () => {}
                );

                resultados.push({
                  contrato_id: rateio.contrato_id,
                  nome_cliente: rateio.nome_cliente,
                  regiao: rateio.regiao,
                  sucesso: true,
                  omie_id: omieId,
                });
              } else {
                Rateio.atualizarStatusOmie(rateio.id, null, "erro", () => {});
                resultados.push({
                  contrato_id: rateio.contrato_id,
                  nome_cliente: rateio.nome_cliente,
                  regiao: rateio.regiao,
                  sucesso: false,
                  erro: resultado.erro,
                });
              }
            } catch (error) {
              resultados.push({
                contrato_id: rateio.contrato_id,
                nome_cliente: rateio.nome_cliente,
                regiao: rateio.regiao,
                sucesso: false,
                erro: error.message,
              });
            }
          }

          const sucessos = resultados.filter((r) => r.sucesso).length;
          const falhas = resultados.filter((r) => !r.sucesso).length;

          resolve({
            sucesso: true,
            regiao: custo.regiao,
            total: rateios.length,
            sucessos: sucessos,
            falhas: falhas,
            resultados: resultados,
          });
        });
      });
    });
  }

  /**
   * Envia rateios para o Omie como contas a pagar (EM LOTE)
   * @param {string|number} custoMensalId
   * @param {string} dataVencimento
   * @param {Object} opcoes - { dryRun: boolean }
   */
  async enviarLoteParaOmie(custoMensalId, dataVencimento, { dryRun = false } = {}) {
    return new Promise((resolve, reject) => {
      // Buscar custo mensal
      CustoMensal.buscarPorId(custoMensalId, async (err, custo) => {
        if (err) return reject(err);
        if (!custo) return reject(new Error("Custo mensal não encontrado"));

        // Usa a data de vencimento do custo se não for fornecida
        const dataVencimentoFinal = dataVencimento || custo.data_vencimento;

        if (!dataVencimentoFinal) {
          return reject(new Error("Data de vencimento não informada"));
        }

        // Buscar rateios
        Rateio.listarPorCusto(custoMensalId, async (err, rateios) => {
          if (err) return reject(err);
          if (rateios.length === 0) {
            return reject(new Error("Nenhum rateio encontrado"));
          }

          // Preparar array de contas para envio em lote
          const contasAPagar = rateios.map((rateio) => ({
            codigo_lancamento_integracao: `RATEIO_${custoMensalId}_${rateio.contrato_id}`,
            valor_documento: rateio.valor_rateado,
            data_vencimento: dataVencimentoFinal,
            codigo_categoria: "2.13.85",
            observacao: `Rateio BackBlaze ${
              custo.regiao || "United States"
            } - ${custo.mes_referencia} (${
              custo.descricao || ""
            }): ${rateio.percentual.toFixed(2)}% of ${custo.valor_total}`,
            codigo_projeto: rateio.projeto_id,
            codigo_tipo_documento: "CRC",
          }));

          try {
            // Enviar TODAS as contas em um único lote (ou simular)
            const resultado = await this.omieService.criarContasPorLote(
              contasAPagar,
              { dryRun }
            );

            // Retorno do dry-run
            if (resultado.dry_run) {
              return resolve({
                dry_run: true,
                regiao: custo.regiao,
                total: rateios.length,
                mensagem: `Simulação de ${rateios.length} conta(s). Nenhum dado foi enviado ao Omie.`,
                contas_formatadas: resultado.contas_formatadas,
                rateios: rateios.map((r, i) => ({
                  contrato_id: r.contrato_id,
                  nome_cliente: r.nome_cliente,
                  valor_rateado: r.valor_rateado,
                  percentual: r.percentual,
                  conta_omie: resultado.contas_formatadas[i],
                })),
              });
            }

            if (resultado.sucesso) {
              // A API do Omie retorna um array com o status de cada conta
              const contasPorLote = resultado.dados.conta_pagar_cadastro || [];
              const resultados = [];

              // Processar resultado de cada conta
              for (let i = 0; i < rateios.length; i++) {
                const rateio = rateios[i];
                const resultadoConta = contasPorLote[i];

                if (resultadoConta && resultadoConta.codigo_status === 0) {
                  // Sucesso
                  const omieId = resultadoConta.codigo_lancamento_omie;
                  Rateio.atualizarStatusOmie(
                    rateio.id,
                    omieId,
                    "enviado_omie",
                    () => {}
                  );

                  resultados.push({
                    contrato_id: rateio.contrato_id,
                    nome_cliente: rateio.nome_cliente,
                    regiao: rateio.regiao,
                    sucesso: true,
                    omie_id: omieId,
                  });
                } else {
                  // Erro
                  const mensagemErro =
                    resultadoConta?.descricao_status || "Erro desconhecido";
                  Rateio.atualizarStatusOmie(rateio.id, null, "erro", () => {});

                  resultados.push({
                    contrato_id: rateio.contrato_id,
                    nome_cliente: rateio.nome_cliente,
                    regiao: rateio.regiao,
                    sucesso: false,
                    erro: mensagemErro,
                  });
                }
              }

              const sucessos = resultados.filter((r) => r.sucesso).length;
              const falhas = resultados.filter((r) => !r.sucesso).length;

              resolve({
                sucesso: true,
                regiao: custo.regiao,
                total: rateios.length,
                sucessos: sucessos,
                falhas: falhas,
                mensagem: `Enviado em lote: ${sucessos} sucessos, ${falhas} falhas`,
                resultados: resultados,
              });
            } else {
              // Erro no lote inteiro
              reject(new Error(`Erro ao enviar lote: ${resultado.erro}`));
            }
          } catch (error) {
            console.error("Erro ao enviar lote para Omie:", error);
            reject(error);
          }
        });
      });
    });
  }

  /**
   * Deleta um rateio específico ou todos os rateios de um custo mensal
   */
  async deletarRateio(custoMensalId, rateioId = null) {
    return new Promise((resolve, reject) => {
      // Buscar custo mensal para verificar status
      CustoMensal.buscarPorId(custoMensalId, (err, custo) => {
        if (err) return reject(err);
        if (!custo) return reject(new Error("Custo mensal não encontrado"));

        // Se deletar rateio individual
        if (rateioId) {
          Rateio.deletarPorId(rateioId, (err) => {
            if (err) return reject(err);

            // Verificar se ainda existem rateios para este custo
            Rateio.listarPorCusto(custoMensalId, (err, rateiosRestantes) => {
              if (err) return reject(err);

              // Se não há mais rateios, volta status para "pendente"
              if (rateiosRestantes.length === 0 && custo.status === "rateado") {
                CustoMensal.atualizarStatus(
                  custoMensalId,
                  "pendente",
                  (err) => {
                    if (err) return reject(err);
                    resolve({
                      sucesso: true,
                      mensagem:
                        "Rateio deletado com sucesso. Status do custo alterado para pendente.",
                    });
                  }
                );
              } else {
                resolve({
                  sucesso: true,
                  mensagem: "Rateio deletado com sucesso",
                });
              }
            });
          });
        } else {
          // Deletar todos os rateios do custo mensal
          Rateio.deletarPorCusto(custoMensalId, (err) => {
            if (err) return reject(err);

            // Volta status para "pendente"
            if (custo.status === "rateado") {
              CustoMensal.atualizarStatus(custoMensalId, "pendente", (err) => {
                if (err) return reject(err);
                resolve({
                  sucesso: true,
                  mensagem:
                    "Todos os rateios foram deletados e o status foi alterado para pendente",
                });
              });
            } else {
              resolve({
                sucesso: true,
                mensagem: "Todos os rateios foram deletados com sucesso",
              });
            }
          });
        }
      });
    });
  }
}

module.exports = RateioService;
