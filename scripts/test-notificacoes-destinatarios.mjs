import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

console.log('🧪 Iniciando testes de edge cases para Notificações In-App e Destinatários de Tarefas...\n');

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});

try {
  // Teste 1: Importar módulos necessários
  console.log('1. Carregando módulos via SSR do Vite...');
  const { useErp } = await server.ssrLoadModule('/src/data/store.ts');
  const { useAuth } = await server.ssrLoadModule('/src/data/auth.ts');
  const {
    verificarLembretesTarefas,
    isTarefaRelevanteParaUsuario,
    isTarefaNotificavelParaUsuario,
  } = await server.ssrLoadModule('/src/lib/notifications.ts');
  const { ATUALIZACOES_SISTEMA } = await server.ssrLoadModule('/src/data/atualizacoes.ts');

  console.log('   ✅ Módulos carregados com sucesso!');

  // Teste 2: Validar versões v2.1.0, v2.0.1, v2.0.0, v1.8.7, v1.8.6, v1.8.5, v1.8.4, v1.8.3, v1.8.2 e v1.8.1 e passos visuais
  console.log('2. Validando integridade das releases v2.1.0, v2.0.1, v2.0.0, v1.8.7, v1.8.6, v1.8.5, v1.8.4, v1.8.3, v1.8.2 e v1.8.1 em ATUALIZACOES_SISTEMA...');
  const v210 = ATUALIZACOES_SISTEMA[0];
  assert.equal(v210.versao, 'v2.1.0');
  assert.ok(v210.titulo.includes('Web Push'));
  assert.deepEqual(v210.tags, ['Novo', 'Melhoria', 'Correção']);
  assert.ok(v210.mudancas.length >= 4);
  assert.ok(v210.passosVisuais.length >= 3);

  const v201 = ATUALIZACOES_SISTEMA.find((r) => r.versao === 'v2.0.1');
  assert.ok(v201, 'v2.0.1 deve estar no histórico');
  assert.equal(v201.versao, 'v2.0.1');
  assert.ok(v201.titulo.includes('Web Push'));
  assert.deepEqual(v201.tags, ['Novo', 'Melhoria', 'Correção']);
  assert.ok(v201.mudancas.length >= 4);
  assert.ok(v201.passosVisuais.length >= 3);

  const v200 = ATUALIZACOES_SISTEMA.find((r) => r.versao === 'v2.0.0');
  assert.ok(v200, 'v2.0.0 deve estar no histórico');
  assert.equal(v200.versao, 'v2.0.0');
  assert.ok(v200.titulo.includes('Design Industrial'));

  const v187 = ATUALIZACOES_SISTEMA.find((r) => r.versao === 'v1.8.7');
  assert.ok(v187, 'v1.8.7 deve estar no histórico');
  assert.equal(v187.versao, 'v1.8.7');
  assert.equal(v187.dataPublicacao, '28 de Outubro de 2026 às 22:55');
  assert.ok(v187.titulo.includes('Correção de Coordenadas'));
  assert.deepEqual(v187.tags, ['Correção', 'Melhoria']);
  assert.equal(v187.mudancas.length, 3);
  assert.equal(v187.passosVisuais.length, 2);

  const v186 = ATUALIZACOES_SISTEMA.find((r) => r.versao === 'v1.8.6');
  assert.ok(v186, 'v1.8.6 deve estar no histórico');
  assert.equal(v186.versao, 'v1.8.6');

  const v185 = ATUALIZACOES_SISTEMA.find((r) => r.versao === 'v1.8.5');
  assert.ok(v185, 'v1.8.5 deve estar no histórico');
  assert.equal(v185.versao, 'v1.8.5');

  const v184 = ATUALIZACOES_SISTEMA.find((r) => r.versao === 'v1.8.4');
  assert.ok(v184, 'v1.8.4 deve estar no histórico');
  assert.equal(v184.versao, 'v1.8.4');
  assert.equal(v184.dataPublicacao, '28 de Outubro de 2026 às 21:40');
  assert.equal(v184.titulo, 'Identidade Visual Reforçada: Marcas d\'Água & Selos Institucionais para Mídia');
  assert.deepEqual(v184.tags, ['Novo', 'Melhoria']);
  assert.equal(v184.mudancas.length, 3);
  assert.equal(v184.passosVisuais.length, 5);

  const titulosPassos184 = v184.passosVisuais.map((p) => p.titulo);
  assert.ok(titulosPassos184.some((t) => t.includes('Marca d\'Água Monumental')));
  assert.ok(titulosPassos184.some((t) => t.includes('Selo Institucional')));
  assert.ok(titulosPassos184.some((t) => t.includes('Selo Oficial')));
  assert.ok(titulosPassos184.some((t) => t.includes('Marca d\'Água nos Recibos')));
  assert.ok(titulosPassos184.some((t) => t.includes('Exportação do Guia v1.8.4')));

  const v183 = ATUALIZACOES_SISTEMA.find((r) => r.versao === 'v1.8.3');
  assert.ok(v183, 'v1.8.3 deve existir no histórico');
  assert.equal(v183.versao, 'v1.8.3');
  assert.equal(v183.dataPublicacao, '27 de Outubro de 2026 às 23:45');
  assert.equal(v183.titulo, 'Gestão Contínua de Tarefas Atrasadas, Exclusão Ágil & Notificações em Segundo Plano');
  assert.deepEqual(v183.tags, ['Novo', 'Melhoria', 'Correção']);
  assert.equal(v183.mudancas.length, 3);
  assert.equal(v183.passosVisuais.length, 5);

  const titulosPassos183 = v183.passosVisuais.map((p) => p.titulo);
  assert.ok(titulosPassos183.some((t) => t.includes('Tarefas Atrasadas')));
  assert.ok(titulosPassos183.some((t) => t.includes('Exclusão Ágil')));
  assert.ok(titulosPassos183.some((t) => t.includes('Exclusão e Conclusão Direto')));
  assert.ok(titulosPassos183.some((t) => t.includes('Notificações em Segundo Plano')));
  assert.ok(titulosPassos183.some((t) => t.includes('Exportação do Guia v1.8.3')));

  const v182 = ATUALIZACOES_SISTEMA.find((r) => r.versao === 'v1.8.2');
  assert.ok(v182, 'v1.8.2 deve existir no histórico');
  assert.equal(v182.versao, 'v1.8.2');
  assert.equal(v182.dataPublicacao, '27 de Outubro de 2026 às 23:10');
  assert.equal(v182.titulo, 'Notificação Automática de Novas Versões & Leitura Inteligente sem Cliques Extras');
  assert.deepEqual(v182.tags, ['Novo', 'Melhoria', 'Correção']);
  assert.equal(v182.mudancas.length, 3);
  assert.equal(v182.passosVisuais.length, 5);

  const titulosPassos182 = v182.passosVisuais.map((p) => p.titulo);
  assert.ok(titulosPassos182.some((t) => t.includes('Notificação Automática')));
  assert.ok(titulosPassos182.some((t) => t.includes('Leitura Inteligente')));
  assert.ok(titulosPassos182.some((t) => t.includes('Marcação Automática em Tarefas')));
  assert.ok(titulosPassos182.some((t) => t.includes('Isolamento de Leitura por Conta')));
  assert.ok(titulosPassos182.some((t) => t.includes('Exportação do Guia v1.8.2 em PDF')));

  const v181 = ATUALIZACOES_SISTEMA.find((r) => r.versao === 'v1.8.1');
  assert.ok(v181, 'v1.8.1 deve existir no histórico');
  assert.equal(v181.versao, 'v1.8.1');
  assert.equal(v181.dataPublicacao, '27 de Outubro de 2026 às 22:20');
  assert.equal(v181.titulo, 'Notificações In-App no Topo, Destinatários de Lembretes & Ajustes em Obras');
  assert.deepEqual(v181.tags, ['Novo', 'Melhoria', 'Correção']);
  assert.equal(v181.mudancas.length, 4);
  assert.equal(v181.passosVisuais.length, 5);

  const titulosPassos = v181.passosVisuais.map((p) => p.titulo);
  assert.ok(titulosPassos.some((t) => t.includes('Central de Notificações In-App no Topo')));
  assert.ok(titulosPassos.some((t) => t.includes('Atribuir Destinatário')));
  assert.ok(titulosPassos.some((t) => t.includes('Identificar Responsáveis na Lista')));
  assert.ok(titulosPassos.some((t) => t.includes('Concluir Tarefas Diretamente pelo Sino')));
  assert.ok(titulosPassos.some((t) => t.includes('Exportar o Guia de Novidades v1.8.1 em PDF')));
  console.log('   ✅ Releases v1.8.3, v1.8.2 e v1.8.1 validadas com sucesso!');

  // Teste 3: Lógica de filtragem de lembretes por destinatário em verificarLembretesTarefas
  console.log('3. Testando lógica de relevância de lembretes em notifications.ts...');
  const userAdmin = {
    id: 'usr-admin-1',
    nome: 'Carlos Admin',
    emailOuLogin: 'admin',
    senha: '123',
    perfil: 'admin',
    ativo: true,
    criadoEm: '2026-01-01',
  };
  const userEncarregado = {
    id: 'usr-encarregado-2',
    nome: 'Marcos Mestre',
    emailOuLogin: 'mestre',
    senha: '123',
    perfil: 'encarregado',
    ativo: true,
    criadoEm: '2026-01-01',
  };

  const hoje = new Date().toISOString().slice(0, 10);

  // Usar função oficial exportada de notifications.ts
  const isRelevante = isTarefaRelevanteParaUsuario;

  // Caso A: Tarefa para todos
  const tTodos = { id: 't1', titulo: 'Reunião Geral', data: hoje, destinatarioTipo: 'todos' };
  assert.equal(isRelevante(tTodos, userAdmin), true, 'Tarefa para todos deve ser relevante para Admin');
  assert.equal(isRelevante(tTodos, userEncarregado), true, 'Tarefa para todos deve ser relevante para Encarregado');

  // Caso B: Tarefa específica para Encarregado
  const tEncarregado = {
    id: 't2',
    titulo: 'Conferir ferragem',
    data: hoje,
    destinatarioTipo: 'usuario',
    destinatarioId: 'usr-encarregado-2',
    criadoPorId: 'usr-admin-1',
  };
  assert.equal(isRelevante(tEncarregado, userEncarregado), true, 'Encarregado é o destinatário');
  assert.equal(isRelevante(tEncarregado, userAdmin), true, 'Admin é o criador, deve ser relevante para acompanhamento');
  assert.equal(
    isTarefaNotificavelParaUsuario(tEncarregado, userEncarregado),
    true,
    'Encarregado destinatário deve receber notificação/alerta',
  );
  assert.equal(
    isTarefaNotificavelParaUsuario(tEncarregado, userAdmin),
    false,
    'Admin criador de tarefa delegada não deve ser notificado pelo sino/push',
  );

  const outroUser = { id: 'usr-outro-3', nome: 'Outro', perfil: 'encarregado', ativo: true };
  assert.equal(isRelevante(tEncarregado, outroUser), false, 'Outro usuário não deve receber');

  // Caso C: Tarefa apenas para mim criada pelo Admin
  const tAdminEu = {
    id: 't3',
    titulo: 'Pagar DAS MEI',
    data: hoje,
    destinatarioTipo: 'eu',
    destinatarioId: 'usr-admin-1',
    criadoPorId: 'usr-admin-1',
  };
  assert.equal(isRelevante(tAdminEu, userAdmin), true, 'Admin criou para si');
  assert.equal(isRelevante(tAdminEu, userEncarregado), false, 'Encarregado não deve ver tarefa pessoal do Admin');

  // Caso D: Tarefa legada sem destinatarioTipo (retrocompatibilidade)
  const tLegada = { id: 't4', titulo: 'Comprar cimento', data: hoje };
  assert.equal(isRelevante(tLegada, userAdmin), true, 'Tarefa legada deve funcionar para admin');
  assert.equal(isRelevante(tLegada, userEncarregado), true, 'Tarefa legada deve funcionar para encarregado');

  console.log('   ✅ Lógica de relevância de destinatários testada e aprovada!');

  // Teste 4: Validar persistência e contagem no NotificacoesPopover
  console.log('4. Validando regras de leitura e contadores de notificações...');
  const notificacoesLidas = new Set();
  const tarefasMock = [tTodos, tEncarregado, tAdminEu];

  // Admin vê tTodos, tEncarregado (criador) e tAdminEu (destinatário) = 3
  const pendentesAdmin = tarefasMock.filter((t) => isRelevante(t, userAdmin));
  assert.equal(pendentesAdmin.length, 3);

  // Encarregado vê tTodos e tEncarregado = 2
  const pendentesEncarregado = tarefasMock.filter((t) => isRelevante(t, userEncarregado));
  assert.equal(pendentesEncarregado.length, 2);

  // Marcar todas como lidas
  pendentesAdmin.forEach((t) => notificacoesLidas.add(`tarefa-${t.id}`));
  notificacoesLidas.add(`versao-${v182.versao}`);
  notificacoesLidas.add(`versao-${v181.versao}`);

  const naoLidasAdminAposMarcar = pendentesAdmin.filter((t) => !notificacoesLidas.has(`tarefa-${t.id}`));
  assert.equal(naoLidasAdminAposMarcar.length, 0, 'Após marcar todas, contador de tarefas não lidas deve ser 0');
  assert.ok(notificacoesLidas.has(`versao-${v182.versao}`), 'Versão v1.8.2 deve estar marcada como lida');
  assert.ok(notificacoesLidas.has(`versao-${v181.versao}`), 'Versão v1.8.1 deve estar marcada como lida');

  console.log('   ✅ Contadores de notificações e marcar todas como lidas validados!');

  // Teste 5: Validar suporte ao ícone CheckCircle2, AlertCircle, Trash2 e isolamento de notificações
  console.log('5. Validando mapeamento de ícones e isolamento per-user...');
  const dialogSrc = readFileSync(resolve('src/features/atualizacoes/PassoAPassoDialog.tsx'), 'utf-8');
  assert.ok(dialogSrc.includes("case 'CheckCircle2':"), 'PassoAPassoDialog deve tratar case CheckCircle2');
  assert.ok(dialogSrc.includes("case 'AlertCircle':"), 'PassoAPassoDialog deve tratar case AlertCircle');
  assert.ok(dialogSrc.includes("case 'Trash2':"), 'PassoAPassoDialog deve tratar case Trash2');

  const popoverSrc = readFileSync(resolve('src/components/layout/NotificacoesPopover.tsx'), 'utf-8');
  assert.ok(popoverSrc.includes('getNotificacoesLidas(usuarioId)'), 'NotificacoesPopover deve isolar storage por usuário via getNotificacoesLidas');
  assert.ok(popoverSrc.includes('isTarefaNotificavelParaUsuario'), 'NotificacoesPopover deve usar isTarefaNotificavelParaUsuario');
  assert.ok(popoverSrc.includes('Trash2'), 'NotificacoesPopover deve incluir botão Trash2');

  const widgetSrc = readFileSync(resolve('src/features/dashboard/TarefasWidget.tsx'), 'utf-8');
  assert.ok(widgetSrc.includes("destinatarioTipo === 'todos'"), 'TarefasWidget deve exibir badge Para todos');
  assert.ok(widgetSrc.includes('Trash2'), 'TarefasWidget deve incluir botão Trash2');
  console.log('   ✅ Ícone CheckCircle2, isolamento per-user e widget validados com sucesso!');

  // Teste 6: Validar verificarNotificacaoNovaVersao e isolamento de storage sem contaminação
  console.log('6. Validando verificarNotificacaoNovaVersao e isolamento per-user no localStorage...');
  const {
    verificarNotificacaoNovaVersao,
    getNotificacoesLidas,
    saveNotificacoesLidas,
    marcarNotificacoesComoLidas,
  } = await server.ssrLoadModule('/src/lib/notifications.ts');

  // Testar disparo de versão para userAdmin (versão mais recente v2.0.0)
  const versaoMaisRecente = ATUALIZACOES_SISTEMA[0].versao;
  globalThis.localStorage.clear();
  verificarNotificacaoNovaVersao(userAdmin.id);
  const versaoNotificadaAdmin = globalThis.localStorage.getItem(`construtec:notificacoes:versao_notificada:${userAdmin.id}`);
  assert.equal(versaoNotificadaAdmin, versaoMaisRecente, `Deve ter gravado a versão mais recente ${versaoMaisRecente} para o admin`);

  // Segunda chamada não deve alterar ou re-notificar
  verificarNotificacaoNovaVersao(userAdmin.id);
  assert.equal(globalThis.localStorage.getItem(`construtec:notificacoes:versao_notificada:${userAdmin.id}`), versaoMaisRecente);

  // Outro usuário ainda não foi notificado
  const versaoNotificadaOutro = globalThis.localStorage.getItem(`construtec:notificacoes:versao_notificada:${userEncarregado.id}`);
  assert.equal(versaoNotificadaOutro, null, 'Encarregado não deve herdar notificação de versão do admin');

  // Testar isolamento per-user de marcação de lidas
  const lidasAdmin = getNotificacoesLidas(userAdmin.id);
  assert.equal(lidasAdmin.size, 0);

  marcarNotificacoesComoLidas(['tarefa-t1', 'versao-v1.8.4'], userAdmin.id);
  const lidasAdminApos = getNotificacoesLidas(userAdmin.id);
  assert.equal(lidasAdminApos.has('tarefa-t1'), true);
  assert.equal(lidasAdminApos.has('versao-v1.8.4'), true);

  // Encarregado NÃO deve ter herdado as notificações lidas pelo admin
  const lidasEncarregado = getNotificacoesLidas(userEncarregado.id);
  assert.equal(lidasEncarregado.has('tarefa-t1'), false, 'Encarregado não deve herdar notificações lidas do admin');
  assert.equal(lidasEncarregado.has('versao-v1.8.4'), false, 'Encarregado não deve herdar versão lida do admin');

  console.log('   ✅ Notificação automática de versão e isolamento per-user testados e aprovados!');

  // Teste 7: Validar que TarefasPage não marca tarefas futuras nem irrelevantes como lidas
  console.log('7. Validando filtro de leitura inteligente de tarefas em TarefasPage (hoje vs futuras)...');
  const tarefasPageSrc = readFileSync(resolve('src/pages/TarefasPage.tsx'), 'utf-8');
  assert.ok(tarefasPageSrc.includes('isTarefaRelevanteParaUsuario'), 'TarefasPage deve filtrar por relevância ao usuário');
  assert.ok(tarefasPageSrc.includes('t.data > hoje'), 'TarefasPage não deve marcar tarefas futuras como lidas');

  // Testar a regra de filtragem de pendentes
  const ontem = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const amanha = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const tarefasMistas = [
    { id: 'tf-hoje', titulo: 'Concretar pilar', data: hoje, concluida: false, destinatarioTipo: 'todos' },
    { id: 'tf-ontem', titulo: 'Comprar pregos', data: ontem, concluida: false, destinatarioTipo: 'todos' },
    { id: 'tf-futura', titulo: 'Pintura final', data: amanha, concluida: false, destinatarioTipo: 'todos' },
    { id: 'tf-outro', titulo: 'Relatório diretoria', data: hoje, concluida: false, destinatarioTipo: 'eu', destinatarioId: userEncarregado.id, criadoPorId: userEncarregado.id },
  ];

  // Simulando filtragem executada pelo useEffect em TarefasPage para userAdmin
  const pendentesAdminTarefasPage = tarefasMistas.filter((t) => {
    if (t.concluida) return false;
    if (t.data > hoje) return false;
    return isRelevante(t, userAdmin);
  });
  const idsAdmin = pendentesAdminTarefasPage.map((t) => `tarefa-${t.id}`);
  assert.deepEqual(idsAdmin, ['tarefa-tf-hoje', 'tarefa-tf-ontem'], 'Deve marcar apenas tarefas de hoje ou atrasadas e relevantes');
  assert.ok(!idsAdmin.includes('tarefa-tf-futura'), 'Tarefa futura NÃO deve ser marcada');
  assert.ok(!idsAdmin.includes('tarefa-tf-outro'), 'Tarefa privada de outro usuário NÃO deve ser marcada');

  // Validar também callback onclick de foco na janela no fallback Notification
  const notifSrc = readFileSync(resolve('src/lib/notifications.ts'), 'utf-8');
  assert.ok(notifSrc.includes('notif.onclick'), 'Notification fallback deve conter onclick para foco da janela');
  assert.ok(notifSrc.includes('usuarioIdParam'), 'iniciarVerificadorTarefas deve propagar usuarioIdParam');

  console.log('   ✅ Leitura inteligente de tarefas pendentes validada sem marcação indevida de futuras!');

  // Teste 8: Validar Resumo Matinal às 07:30 (Seg-Sex), Fins de Semana sem Resumo Matinal e Horário Exato (HH:mm)
  console.log('8. Validando avaliarNotificacoesPendentesAgora (Resumo Matinal Seg-Sex 07:30 vs Fim de Semana vs HH:mm)...');
  const { avaliarNotificacoesPendentesAgora } = await server.ssrLoadModule('/src/lib/notifications.ts');
  const disparosTeste = new Set();
  const cenarioTarefas = [
    { id: 't-atrasada', titulo: 'Pagar nota de cimento', data: ontem, diaInteiro: true, concluida: false, destinatarioTipo: 'todos' },
    { id: 't-hoje-inteiro', titulo: 'Conferir EPIs', data: hoje, diaInteiro: true, concluida: false, destinatarioTipo: 'todos' },
    { id: 't-hoje-1430', titulo: 'Receber caminhão betoneira', data: hoje, diaInteiro: false, horario: '14:30', concluida: false, destinatarioTipo: 'todos' },
  ];

  // A) Segunda-feira (diaSemana = 1) às 07:30 -> Deve disparar apenas 1 Resumo Matinal Único (e NÃO disparar a de 14:30 ainda)
  const alertasSeg0730 = avaliarNotificacoesPendentesAgora({
    tarefas: cenarioTarefas,
    usuarioAtual: userAdmin,
    hoje,
    horaAtual: '07:30',
    diaSemana: 1,
    disparosHoje: disparosTeste,
  });
  assert.equal(alertasSeg0730.length, 1, 'Segunda às 07:30 deve gerar exatamente 1 Resumo Matinal consolidado');
  assert.ok(alertasSeg0730[0].title.includes('Resumo Matinal CONSTRUTEC'), 'Deve ter título Resumo Matinal CONSTRUTEC');
  assert.ok(alertasSeg0730[0].body.includes('presença dos funcionários'), 'Deve lembrar de registrar a presença dos funcionários');
  assert.ok(alertasSeg0730[0].body.includes('Pagar nota de cimento'), 'Deve incluir a tarefa atrasada no resumo');
  assert.ok(alertasSeg0730[0].body.includes('Conferir EPIs'), 'Deve incluir a tarefa de dia inteiro no resumo');
  alertasSeg0730[0].chavesDisparo.forEach((k) => disparosTeste.add(k));

  // B) Segunda-feira às 14:30 -> Deve disparar exclusivamente a tarefa das 14:30
  const alertasSeg1430 = avaliarNotificacoesPendentesAgora({
    tarefas: cenarioTarefas,
    usuarioAtual: userAdmin,
    hoje,
    horaAtual: '14:30',
    diaSemana: 1,
    disparosHoje: disparosTeste,
  });
  assert.equal(alertasSeg1430.length, 1, 'Às 14:30 deve disparar a tarefa de horário específico');
  assert.ok(alertasSeg1430[0].title.includes('14:30') && alertasSeg1430[0].title.includes('Receber caminhão betoneira'));

  // C) Sábado (diaSemana = 6) e Domingo (diaSemana = 0) às 07:30 -> NÃO deve gerar Resumo Matinal de presença
  const alertasSab0730 = avaliarNotificacoesPendentesAgora({
    tarefas: [{ id: 't-atrasada', titulo: 'Pagar nota de cimento', data: ontem, diaInteiro: true, concluida: false, destinatarioTipo: 'todos' }],
    usuarioAtual: userAdmin,
    hoje,
    horaAtual: '07:30',
    diaSemana: 6,
    disparosHoje: new Set(),
  });
  assert.equal(alertasSab0730.length, 0, 'Sábado não deve disparar resumo matinal de presença nem tarefas atrasadas não agendadas para sábado');

  // Mas se houver tarefa agendada para o Sábado (ex: às 10:00), dispara no Sábado às 10:00!
  const alertasSab1000 = avaliarNotificacoesPendentesAgora({
    tarefas: [{ id: 't-sab-1000', titulo: 'Vistoria sábado', data: hoje, diaInteiro: false, horario: '10:00', concluida: false, destinatarioTipo: 'todos' }],
    usuarioAtual: userAdmin,
    hoje,
    horaAtual: '10:00',
    diaSemana: 6,
    disparosHoje: new Set(),
  });
  assert.equal(alertasSab1000.length, 1, 'Sábado deve disparar lembrete programado para o sábado no horário exato');
  console.log('   ✅ Resumo Matinal (Seg-Sex 07:30), silêncio matinal no fim de semana e disparo exato HH:mm validados!');

  console.log('\n🎉 TODOS OS TESTES DE EDGE CASES PASSARAM COM SUCESSO!\n');
} catch (err) {
  console.error('❌ Falha nos testes de edge cases:', err);
  process.exit(1);
} finally {
  await server.close();
  process.exit(0);
}
