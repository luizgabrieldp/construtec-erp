import { fmtBRL, fmtDate } from './format';
import { today } from './dates';
import { escapeHtml } from './crypto';
import type { ConfigEmpresa } from '@/domain/types';
import type { DadosRecibo } from '@/features/folha/RecibosFolhaDialog';

export interface DadosEmpreiteiroImpressao {
  empreiteiroNome: string;
  empreiteiroCpf?: string;
  empreiteiroTelefone?: string;
  empreiteiroPix?: string;
  tipo: string;
  inicio: string;
  fim: string;
  dataEmissao?: string;
  itens: Array<{
    nome: string;
    funcao: string;
    diasTrabalhados: number;
    diaria: number;
    total: number;
    isEmpreiteiroProprio?: boolean;
  }>;
  totalGeral: number;
}

interface EmpresaResolvida {
  nome: string;
  metaHtml: string;
}

function resolverEmpresaImpressao(empresa?: ConfigEmpresa | string): EmpresaResolvida {
  if (typeof empresa === 'string') {
    return {
      nome: empresa.trim() || 'CONSTRUTEC',
      metaHtml: '',
    };
  }
  const nome =
    empresa?.nomeFantasia?.trim() ||
    empresa?.nome?.trim() ||
    empresa?.razaoSocial?.trim() ||
    'CONSTRUTEC';
  const cidade = empresa?.cidadeUf?.trim() || empresa?.cidade?.trim() || '';
  const razaoSocial =
    empresa?.razaoSocial?.trim() && empresa.razaoSocial.trim() !== nome
      ? empresa.razaoSocial.trim()
      : '';
  const partes = [
    razaoSocial,
    empresa?.cnpj?.trim() ? `CNPJ: ${empresa.cnpj.trim()}` : '',
    cidade,
    empresa?.telefone?.trim() || '',
    empresa?.endereco?.trim() || '',
  ].filter(Boolean);
  const metaHtml = partes.length > 0 ? `<div class="company-meta">${escapeHtml(partes.join(' • '))}</div>` : '';
  return { nome, metaHtml };
}

/**
 * Imprime HTML diretamente através de um iframe isolado de alta performance.
 * - Não afeta o DOM da aplicação React principal
 * - Não trava a thread da UI nem causa recálculos pesados de layout
 * - Não sofre com timeouts prematuros durante o diálogo do navegador
 * - 100% compatível com iOS Safari, Android Chrome e Desktop
 */
export function imprimirHtmlIframe(conteudoHtml: string, tituloDoc: string = 'Recibo de Pagamento') {
  // Remove qualquer iframe de impressão antigo pendente
  const antigo = document.getElementById('construtec-print-iframe');
  if (antigo) {
    try {
      antigo.remove();
    } catch {}
  }

  const iframe = document.createElement('iframe');
  iframe.id = 'construtec-print-iframe';
  iframe.setAttribute(
    'style',
    'position:fixed;right:-9999px;bottom:-9999px;width:10px;height:10px;opacity:0;pointer-events:none;border:none;',
  );

  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    try {
      iframe.remove();
    } catch {}
    window.print();
    return;
  }

  const css = `
    @page {
      size: A4 portrait;
      margin: 8mm 10mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      background: #fff;
      color: #000;
      font-size: 11px;
      line-height: 1.35;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .receipt-page {
      position: relative;
      width: 100%;
      box-sizing: border-box;
      padding: 8mm 9mm;
      border: 1.5px solid #000;
      border-radius: 6px;
      page-break-inside: avoid;
      break-inside: avoid;
      page-break-after: always;
      break-after: page;
      background: #fff;
      margin-bottom: 24px;
      overflow: hidden;
    }
    .receipt-page:last-child {
      page-break-after: auto;
      break-after: auto;
      margin-bottom: 0;
    }
    .watermark-emblem {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 280px;
      opacity: 0.06;
      z-index: 0;
      pointer-events: none;
      -webkit-user-select: none;
      user-select: none;
    }
    .header-box,
    .info-grid,
    table.data-table,
    .termo-quitacao,
    .signatures-grid {
      position: relative;
      z-index: 1;
    }
    .header-box {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 1.5px solid #000;
      padding-bottom: 8px;
      margin-bottom: 8px;
    }
    .header-brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .logo-img {
      width: 44px;
      height: 44px;
      object-fit: contain;
    }
    .company-title {
      font-size: 19px;
      font-weight: 900;
      letter-spacing: -0.5px;
      line-height: 1;
    }
    .company-sub {
      font-size: 10px;
      text-transform: uppercase;
      color: #4b5563;
      margin-top: 2px;
    }
    .company-meta {
      font-size: 9.5px;
      color: #374151;
      font-weight: 500;
      margin-top: 1px;
    }
    .header-meta {
      text-align: right;
      font-size: 10px;
    }
    .tag-num {
      display: inline-block;
      background: #f3f4f6;
      border: 1px solid #9ca3af;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: bold;
      text-transform: uppercase;
    }
    .meta-line {
      margin-top: 2px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px 12px;
      background: rgba(249, 250, 251, 0.85);
      border: 1px solid #9ca3af;
      border-radius: 4px;
      padding: 8px;
      font-size: 10px;
      margin-bottom: 8px;
    }
    .info-label {
      font-size: 9px;
      text-transform: uppercase;
      font-weight: bold;
      color: #4b5563;
      display: block;
    }
    .info-val {
      font-weight: 600;
      color: #111827;
    }
    table.data-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #9ca3af;
      font-size: 10px;
      margin-bottom: 8px;
    }
    table.data-table th, table.data-table td {
      border: 1px solid #d1d5db;
      padding: 5px 8px;
    }
    table.data-table th {
      background: rgba(243, 244, 246, 0.85);
      font-weight: bold;
      text-align: left;
    }
    table.data-table tfoot td {
      background: rgba(243, 244, 246, 0.85);
      font-weight: bold;
      border-top: 1.5px solid #000;
      font-size: 11px;
    }
    .termo-quitacao {
      border: 1px solid #d1d5db;
      background: rgba(249, 250, 251, 0.85);
      padding: 8px;
      border-radius: 4px;
      font-size: 9.5px;
      color: #1f2937;
      line-height: 1.35;
      margin-bottom: 16px;
    }
    .signatures-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      text-align: center;
      font-size: 10px;
      padding-top: 8px;
    }
    .sig-line {
      border-top: 1px solid #000;
      padding-top: 4px;
      width: 220px;
      margin: 0 auto;
      font-weight: bold;
    }
    .sig-sub {
      font-size: 9px;
      color: #4b5563;
      margin-top: 2px;
    }
    @media screen {
      body {
        padding: 20px;
        background: #e5e7eb;
      }
      .receipt-page {
        margin: 0 auto 20px auto;
        max-width: 210mm;
        box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
      }
    }
  `;

  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html lang="pt-BR">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${escapeHtml(tituloDoc)}</title>
        <style>${css}</style>
      </head>
      <body>
        ${conteudoHtml}
      </body>
    </html>
  `);
  doc.close();

  let cleaned = false;
  let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    try {
      iframe.contentWindow?.removeEventListener('afterprint', cleanup);
    } catch {}
    try {
      window.removeEventListener('afterprint', cleanup);
    } catch {}
    try {
      iframe.remove();
    } catch {}
  };

  const disparar = () => {
    try {
      iframe.contentWindow?.addEventListener('afterprint', cleanup, { once: true });
      window.addEventListener('afterprint', cleanup, { once: true });
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (err) {
      console.warn('Erro ao acionar impressão no iframe, tentando window.print:', err);
      window.print();
    } finally {
      fallbackTimer = setTimeout(cleanup, 60_000);
    }
  };

  // Garante renderização e decodificação das imagens antes de abrir o diálogo
  const imagens = Array.from(doc.images);
  if (imagens.length === 0) {
    setTimeout(disparar, 60);
  } else {
    Promise.all(
      imagens.map(
        (img) =>
          new Promise((resolve) => {
            if (img.complete) resolve(true);
            else {
              img.onload = () => resolve(true);
              img.onerror = () => resolve(true);
            }
          }),
      ),
    ).then(() => {
      setTimeout(disparar, 60);
    });
  }
}

/**
 * Converte a lista de recibos individuais em HTML ultra leve para impressão instantânea.
 */
export function gerarHtmlRecibosIndividuais(
  recibos: DadosRecibo[],
  empresa?: ConfigEmpresa | string,
): string {
  const dataAtual = today();
  const emp = resolverEmpresaImpressao(empresa);
  const nomeEmpresaSafe = escapeHtml(emp.nome);

  return recibos
    .map((r) => {
      const obrasStr = r.obrasNomes.length > 0 ? r.obrasNomes.join(', ') : 'Sede / Matriz';
      const ajustesRows = (r.ajustes || [])
        .map(
          (aj) => `
          <tr>
            <td>${escapeHtml(aj.descricao)}</td>
            <td style="text-align:center;">-</td>
            <td style="text-align:right;">${escapeHtml(aj.valor >= 0 ? `+${fmtBRL(aj.valor)}` : fmtBRL(aj.valor))}</td>
          </tr>
        `,
        )
        .join('');

      const numRecibo = escapeHtml(r.id.slice(-6).toUpperCase());
      const nomeColab = escapeHtml(r.funcionarioNome);
      const funcaoColab = escapeHtml(r.funcionarioFuncao);
      const regimeColab = escapeHtml(r.funcionarioRegime);
      const telBase = r.funcionarioTelefone || 'Não informado';
      const telPixColab = escapeHtml(
        r.funcionarioPix ? `${telBase} | Pix: ${r.funcionarioPix}` : telBase,
      );
      const tipoSafe = escapeHtml(r.tipo);
      const tipoUpperSafe = escapeHtml(r.tipo.toUpperCase());
      const emissaoSafe = escapeHtml(fmtDate(r.dataEmissao || dataAtual));
      const inicioSafe = escapeHtml(fmtDate(r.inicio));
      const fimSafe = escapeHtml(fmtDate(r.fim));
      const diasSafe = escapeHtml(r.diasTrabalhados);
      const valorBaseSafe = escapeHtml(fmtBRL(r.valorBase));
      const totalSafe = escapeHtml(fmtBRL(r.total));

      return `
        <div class="receipt-page">
          <img src="/logo-emblema-trim.png" alt="" class="watermark-emblem" style="opacity: 0.06; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 280px; z-index: 0; pointer-events: none;" />
          <div class="header-box">
            <div class="header-brand">
              <img src="/logo-emblema-trim.png" alt="${nomeEmpresaSafe}" class="logo-img" />
              <div>
                <div class="company-title">${nomeEmpresaSafe}</div>
                <div class="company-sub">Construção Civil &amp; Reformas em Geral</div>
                ${emp.metaHtml}
              </div>
            </div>
            <div class="header-meta">
              <div class="tag-num">RECIBO DE PAGAMENTO #${numRecibo}</div>
              <div class="meta-line"><strong>Emissão:</strong> ${emissaoSafe}</div>
              <div class="meta-line"><strong>Período:</strong> ${inicioSafe} a ${fimSafe}</div>
              <div class="meta-line"><strong>Regime:</strong> ${tipoUpperSafe}</div>
            </div>
          </div>

          <div class="info-grid">
            <div>
              <span class="info-label">Colaborador / Beneficiário:</span>
              <span class="info-val" style="font-size:11px;">${nomeColab}</span>
            </div>
            <div>
              <span class="info-label">Função / Regime:</span>
              <span class="info-val">${funcaoColab} (${regimeColab})</span>
            </div>
            <div>
              <span class="info-label">Telefone / Chave Pix:</span>
              <span class="info-val">${telPixColab}</span>
            </div>
            <div>
              <span class="info-label">Canteiro(s) Atuado(s):</span>
              <span class="info-val">${escapeHtml(obrasStr)}</span>
            </div>
          </div>

          <table class="data-table">
            <thead>
              <tr>
                <th>Discriminação das Diárias e Serviços</th>
                <th style="text-align:center;width:120px;">Referência</th>
                <th style="text-align:right;width:110px;">Valor (R$)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Remuneração Base apurada no período (${tipoSafe})</td>
                <td style="text-align:center;font-weight:600;">${diasSafe} dias trabalhados</td>
                <td style="text-align:right;font-weight:600;">${valorBaseSafe}</td>
              </tr>
              ${ajustesRows}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="2" style="text-align:right;text-transform:uppercase;">VALOR LÍQUIDO A RECEBER:</td>
                <td style="text-align:right;font-weight:900;font-size:12px;">${totalSafe}</td>
              </tr>
            </tfoot>
          </table>

          <div class="termo-quitacao">
            Declaro que recebi da empresa <strong>${nomeEmpresaSafe}</strong> a quantia líquida de 
            <strong>${totalSafe}</strong> discriminada neste comprovante, correspondente à quitação integral
            dos serviços e diárias prestados no período de <strong>${inicioSafe} a ${fimSafe}</strong>, 
            dando plena, rasa e irrevogável quitação.
          </div>

          <div class="signatures-grid">
            <div>
              <div class="sig-line">${nomeColab}</div>
              <div class="sig-sub">Assinatura do Colaborador</div>
            </div>
            <div>
              <div class="sig-line">${nomeEmpresaSafe}</div>
              <div class="sig-sub">Encarregado / Responsável Financeiro</div>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

/**
 * Converte os dados do empreiteiro em HTML otimizado para impressão A4 sem travamentos.
 */
export function gerarHtmlReciboEmpreiteiro(
  dados: DadosEmpreiteiroImpressao,
  empresa?: ConfigEmpresa | string,
): string {
  const dataAtual = today();
  const emp = resolverEmpresaImpressao(empresa);
  const nomeEmpresaSafe = escapeHtml(emp.nome);

  const itensRows = dados.itens
    .map(
      (item) => `
      <tr>
        <td style="font-weight:600;">${escapeHtml(item.nome)} ${item.isEmpreiteiroProprio ? '(Empreiteiro)' : ''}</td>
        <td>${escapeHtml(item.funcao)}</td>
        <td style="text-align:center;font-weight:bold;">${escapeHtml(item.diasTrabalhados)}</td>
        <td style="text-align:right;">${escapeHtml(fmtBRL(item.diaria))}</td>
        <td style="text-align:right;font-weight:bold;">${escapeHtml(fmtBRL(item.total))}</td>
      </tr>
    `,
    )
    .join('');

  const empreiteiroNomeSafe = escapeHtml(dados.empreiteiroNome);
  const empreiteiroCpfSafe = escapeHtml(dados.empreiteiroCpf || 'Não informado');
  const empreiteiroTelSafe = escapeHtml(dados.empreiteiroTelefone || 'Não informado');
  const empreiteiroPixSafe = escapeHtml(dados.empreiteiroPix || 'Não informada');
  const tipoUpperSafe = escapeHtml(dados.tipo.toUpperCase());
  const emissaoSafe = escapeHtml(fmtDate(dados.dataEmissao || dataAtual));
  const inicioSafe = escapeHtml(fmtDate(dados.inicio));
  const fimSafe = escapeHtml(fmtDate(dados.fim));
  const totalGeralSafe = escapeHtml(fmtBRL(dados.totalGeral));

  return `
    <div class="receipt-page">
      <img src="/logo-emblema-trim.png" alt="" class="watermark-emblem" style="opacity: 0.06; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 280px; z-index: 0; pointer-events: none;" />
      <div class="header-box">
        <div class="header-brand">
          <img src="/logo-emblema-trim.png" alt="${nomeEmpresaSafe}" class="logo-img" />
          <div>
            <div class="company-title">${nomeEmpresaSafe}</div>
            <div class="company-sub">Construção Civil &amp; Reformas em Geral</div>
            ${emp.metaHtml}
          </div>
        </div>
        <div class="header-meta">
          <div class="tag-num">RECIBO CONSOLIDADO DO EMPREITEIRO (${tipoUpperSafe})</div>
          <div class="meta-line"><strong>Emissão:</strong> ${emissaoSafe}</div>
          <div class="meta-line"><strong>Período:</strong> ${inicioSafe} a ${fimSafe}</div>
        </div>
      </div>

      <div class="info-grid">
        <div>
          <span class="info-label">Empreiteiro Responsável:</span>
          <span class="info-val" style="font-size:11px;">${empreiteiroNomeSafe}</span>
        </div>
        <div>
          <span class="info-label">CPF / CNPJ:</span>
          <span class="info-val">${empreiteiroCpfSafe}</span>
        </div>
        <div>
          <span class="info-label">Telefone / WhatsApp:</span>
          <span class="info-val">${empreiteiroTelSafe}</span>
        </div>
        <div>
          <span class="info-label">Chave Pix para Repasse:</span>
          <span class="info-val">${empreiteiroPixSafe}</span>
        </div>
      </div>

      <table class="data-table">
        <thead>
          <tr>
            <th>Nome do Colaborador</th>
            <th>Função</th>
            <th style="text-align:center;width:60px;">Dias</th>
            <th style="text-align:right;width:95px;">Diária (R$)</th>
            <th style="text-align:right;width:105px;">Total (R$)</th>
          </tr>
        </thead>
        <tbody>
          ${itensRows}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="4" style="text-align:right;text-transform:uppercase;">VALOR TOTAL CONSOLIDADO PARA REPASSE:</td>
            <td style="text-align:right;font-weight:900;font-size:12px;">${totalGeralSafe}</td>
          </tr>
        </tfoot>
      </table>

      <div class="termo-quitacao">
        Declaro que recebi da empresa <strong>${nomeEmpresaSafe}</strong> a quantia total consolidada de 
        <strong>${totalGeralSafe}</strong> discriminada neste comprovante, correspondente
        ao repasse integral de diárias e serviços prestados pela equipe sob minha coordenação no período de 
        <strong>${inicioSafe} a ${fimSafe}</strong>, dando plena, rasa e irrevogável quitação.
      </div>

      <div class="signatures-grid">
        <div>
          <div class="sig-line">${empreiteiroNomeSafe}</div>
          <div class="sig-sub">Assinatura do Empreiteiro</div>
        </div>
        <div>
          <div class="sig-line">${nomeEmpresaSafe}</div>
          <div class="sig-sub">Construtora / Responsável Financeiro</div>
        </div>
      </div>
    </div>
  `;
}
