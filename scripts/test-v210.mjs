import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const storageMap = new Map();
globalThis.localStorage = {
  getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
  setItem: (k, v) => storageMap.set(k, String(v)),
  removeItem: (k) => storageMap.delete(k),
  clear: () => storageMap.clear(),
};

globalThis.window = {
  localStorage: globalThis.localStorage,
  addEventListener: () => {},
  removeEventListener: () => {},
  matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
};

console.log('🧪 Iniciando suíte de validação v2.1.0...\n');

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});

try {
  // 1. sync.ts: empresaDetalhes + podarDeletedIds
  console.log('1. Validando persistência de config.empresaDetalhes e poda de tombstones em sync.ts...');
  const { normalizarDadosErp, mesclarDadosErp, podarDeletedIds } = await server.ssrLoadModule('/src/data/sync.ts');

  const empresaDetalhesMock = {
    nomeFantasia: 'Construtora Exemplo LTDA',
    nome: 'Construtora Exemplo LTDA',
    razaoSocial: 'Construtora Exemplo Engenharia LTDA',
    cnpj: '12.345.678/0001-99',
    endereco: 'Av. Principal, 1000',
    cidadeUf: 'Petrolina - PE',
    telefone: '(87) 99999-0000',
  };

  const baseDados = {
    version: 3,
    config: {
      empresa: 'Construtora Exemplo LTDA',
      empresaDetalhes: empresaDetalhesMock,
      saldoInicial: 1000,
      dataSaldoInicial: '2026-01-01',
    },
    obras: [],
    fornecedores: [],
    materiais: [],
    compras: [],
    movimentos: [],
    locacoes: [],
    funcionarios: [],
    funcoesCustomizadas: [],
    apontamentos: {},
    fechamentos: [],
    servicos: [],
    tarefas: [],
    contasPagar: [],
    contasReceber: [],
    recorrencias: [],
    audit: [],
  };

  const norm = normalizarDadosErp(baseDados);
  assert.deepEqual(
    norm.config.empresaDetalhes?.cnpj,
    '12.345.678/0001-99',
    'normalizarDadosErp deve preservar config.empresaDetalhes',
  );

  const vazioSemDetalhes = normalizarDadosErp({
    ...baseDados,
    config: { empresa: 'CONSTRUTEC', saldoInicial: 0, dataSaldoInicial: '2026-01-01' },
  });
  const mesclado = mesclarDadosErp(norm, vazioSemDetalhes);
  assert.equal(
    mesclado.config.empresaDetalhes?.cnpj,
    '12.345.678/0001-99',
    'mesclarDadosErp deve preservar empresaDetalhes quando um dos lados não preencher',
  );

  const agoraMs = 1_800_000_000_000;
  const cemDiasMs = 100 * 86_400_000;
  const dezDiasMs = 10 * 86_400_000;
  const podado = podarDeletedIds(
    {
      tomb_real_antigo: agoraMs - cemDiasMs,
      tomb_real_recente: agoraMs - dezDiasMs,
      tomb_sintetico_teste: 4800,
    },
    agoraMs,
  );
  assert.equal('tomb_real_antigo' in podado, false, 'Tombstone real > 90 dias deve ser podado');
  assert.equal(podado.tomb_real_recente, agoraMs - dezDiasMs, 'Tombstone real <= 90 dias deve ser mantido');
  assert.equal(podado.tomb_sintetico_teste, 4800, 'Timestamp sintético baixo de teste deve ser preservado');
  console.log('   ✅ sync.ts validado!');

  // 2. utils.ts: cn com tailwind-merge
  console.log('2. Validando cn() com tailwind-merge em src/lib/utils.ts...');
  const { cn } = await server.ssrLoadModule('/src/lib/utils.ts');
  assert.equal(cn('p-2', 'p-4'), 'p-4', 'cn("p-2", "p-4") deve resolver conflito para "p-4"');
  assert.equal(cn('text-xs text-muted', 'text-fg'), 'text-xs text-fg');
  console.log('   ✅ tailwind-merge em cn() validado!');

  // 3. api/_webpush.js: anti-SSRF e zero VAPID_PRIVATE_KEY hardcoded
  console.log('3. Validando segurança em api/_webpush.js...');
  const webpushSrc = readFileSync(resolve('api/_webpush.js'), 'utf-8');
  assert.ok(
    !/VAPID_PRIVATE_KEY\s*\|\|\s*['"][^'"]{10,}['"]/.test(webpushSrc),
    'api/_webpush.js não deve ter fallback literal para VAPID_PRIVATE_KEY',
  );
  const { isValidPushEndpoint } = await import('../api/_webpush.js');
  assert.equal(isValidPushEndpoint('https://fcm.googleapis.com/fcm/send/abc123'), true);
  assert.equal(isValidPushEndpoint('https://web.push.apple.com/QABCD123'), true);
  assert.equal(isValidPushEndpoint('https://updates.push.services.mozilla.com/wpush/v2/xyz'), true);
  assert.equal(isValidPushEndpoint('https://wns2-bn2p.notify.windows.com/w/?token=123'), true);
  assert.equal(isValidPushEndpoint('http://fcm.googleapis.com/fcm/send/abc123'), false, 'HTTP deve ser bloqueado');
  assert.equal(isValidPushEndpoint('https://localhost:3000/push'), false, 'localhost deve ser bloqueado');
  assert.equal(isValidPushEndpoint('https://169.254.169.254/latest/meta-data'), false, 'Metadata IP deve ser bloqueado');
  assert.equal(isValidPushEndpoint('https://10.0.0.1/internal'), false, 'IP interno deve ser bloqueado');
  assert.equal(isValidPushEndpoint('https://evil.attacker.com/hook'), false, 'Domínio arbitrário deve ser bloqueado');
  console.log('   ✅ api/_webpush.js validado!');

  // 4. Cron, Service Worker e Paths Unificados
  console.log('4. Validando cron-notifications.js, sw.js e workflow GitHub Actions...');
  const cronSrc = readFileSync(resolve('api/cron-notifications.js'), 'utf-8');
  assert.ok(cronSrc.includes('FIRESTORE_BASE_URL') || webpushSrc.includes('/documents/erp'), 'Endpoints devem usar coleção erp');
  assert.ok(cronSrc.includes('push_disparos'), 'Cron deve registrar idempotência em push_disparos');
  assert.ok(cronSrc.includes('CRON_SECRET'), 'Cron deve exigir CRON_SECRET');

  const swSrc = readFileSync(resolve('public/sw.js'), 'utf-8');
  assert.ok(swSrc.includes('/documents/erp/dados'), 'Service Worker deve ler erp/dados');
  assert.ok(swSrc.includes("'/logo-completo-trim.png'"), 'Service Worker deve pré-cachear logo-completo-trim.png');
  assert.ok(swSrc.includes("'/logo-completo-dark-trim.png'"), 'Service Worker deve pré-cachear logo-completo-dark-trim.png');
  const workflowPath = resolve('.github/workflows/push-notifications-cron.yml');
  assert.ok(existsSync(workflowPath), 'Workflow cron GitHub Actions deve existir');
  const workflowSrc = readFileSync(workflowPath, 'utf-8');
  assert.ok(
    !/^\s*if:.*secrets\./m.test(workflowSrc),
    'Workflow GitHub Actions não deve referenciar secrets no campo if do job',
  );
  console.log('   ✅ Web Push & Cron validados!');

  // 5. Privacidade de tarefas, Presença desmarcável, Top Layer, Dialog, CSS, Manifest e FolhaPage
  console.log('5. Validando correções de UX, Top Layer, Manifest e FolhaPage...');
  const tarefasPageSrc = readFileSync(resolve('src/pages/TarefasPage.tsx'), 'utf-8');
  const tarefasWidgetSrc = readFileSync(resolve('src/features/dashboard/TarefasWidget.tsx'), 'utf-8');
  assert.ok(tarefasPageSrc.includes('isTarefaRelevanteParaUsuario'), 'TarefasPage deve filtrar por isTarefaRelevanteParaUsuario');
  assert.ok(tarefasWidgetSrc.includes('isTarefaRelevanteParaUsuario'), 'TarefasWidget deve filtrar por isTarefaRelevanteParaUsuario');

  const gradeSrc = readFileSync(resolve('src/features/folha/ApontamentoGrade.tsx'), 'utf-8');
  assert.ok(gradeSrc.includes('delete d.apontamentos[k]'), 'ApontamentoGrade deve permitir desmarcar apontamento ativo voltando para Pendente');

  const toastSrc = readFileSync(resolve('src/components/ui/Toast.tsx'), 'utf-8');
  const appSrc = readFileSync(resolve('src/app/App.tsx'), 'utf-8');
  assert.ok(
    toastSrc.includes('popover="manual"') || toastSrc.includes("popover: 'manual'"),
    'Toaster deve usar Top Layer popover manual',
  );
  assert.ok(appSrc.includes('<Toaster />'), 'App.tsx deve montar Toaster globalmente');

  const dialogSrc = readFileSync(resolve('src/components/ui/Dialog.tsx'), 'utf-8');
  assert.ok(dialogSrc.includes('useId'), 'Dialog deve usar useId() para aria-labelledby');
  assert.ok(dialogSrc.includes('.cx-dialog-scroll'), 'Dialog deve proteger foco em modais empilhados via .cx-dialog-scroll');

  const cssSrc = readFileSync(resolve('src/index.css'), 'utf-8');
  assert.ok(cssSrc.includes('user-select: text'), 'src/index.css deve liberar seleção de texto em modais');

  const manifest = JSON.parse(readFileSync(resolve('public/manifest.json'), 'utf-8'));
  assert.equal(manifest.orientation, 'any', 'manifest.json deve permitir orientation "any"');
  assert.ok(
    Array.isArray(manifest.icons) && manifest.icons.every((ic) => ic.purpose === 'any' || ic.purpose === 'maskable'),
    'manifest.json não deve combinar "any maskable" na mesma entrada',
  );

  const folhaSrc = readFileSync(resolve('src/pages/FolhaPage.tsx'), 'utf-8');
  const mobileCardsMatches = folhaSrc.match(/\{\/\* Mobile Cards \(telas < md\) \*\/\}/g) || [];
  assert.equal(mobileCardsMatches.length, 1, 'FolhaPage deve ter exatamente 1 bloco de Mobile Cards (apenas no histórico)');

  const manualHtmlSrc = readFileSync(resolve('public/manual-atualizacoes.html'), 'utf-8');
  assert.ok(manualHtmlSrc.includes('logo-completo-dark-trim.png'), 'manual-atualizacoes.html deve alternar para logo-completo-dark-trim.png no modo escuro');

  const passoDialogSrc = readFileSync(resolve('src/features/atualizacoes/PassoAPassoDialog.tsx'), 'utf-8');
  assert.ok(passoDialogSrc.includes("case 'Shield':"), 'PassoAPassoDialog deve mapear case Shield');

  console.log('   ✅ UX, Top Layer, Manifest e FolhaPage validados!');
  console.log('\n🎉 Todos os testes da v2.1.0 passaram com sucesso!');
} finally {
  await server.close();
}
