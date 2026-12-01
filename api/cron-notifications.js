import {
  FIRESTORE_BASE_URL,
  fromFirestoreFields,
  isValidPushEndpoint,
  sendWebPushNotification,
  toFirestoreValue,
} from './_webpush.js';

function obterDataHoraBrasilia() {
  const agora = new Date();
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    weekday: 'short',
  });
  const parts = fmt.formatToParts(agora);
  const map = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  const hoje = `${map.year}-${map.month}-${map.day}`;
  const horaAtual = `${map.hour === '24' ? '00' : map.hour}:${map.minute}`;
  const mapSemana = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const diaSemana = mapSemana[map.weekday] ?? agora.getDay();
  return { hoje, horaAtual, diaSemana };
}

/**
 * Regra estrita de notificação por usuário:
 * - 'todos' (ou sem tipo): todos
 * - 'eu': apenas destinatarioId ou criadoPorId
 * - 'usuario': exclusivamente destinatarioId (criador acompanha na lista de tarefas, sem receber push delegado)
 */
function isTarefaNotificavel(t, usuarioId) {
  if (!usuarioId) return true;
  if (!t.destinatarioTipo || t.destinatarioTipo === 'todos') return true;
  if (t.destinatarioTipo === 'eu') {
    if (!t.destinatarioId) return !t.criadoPorId || t.criadoPorId === usuarioId;
    return t.destinatarioId === usuarioId;
  }
  if (t.destinatarioTipo === 'usuario') {
    return t.destinatarioId === usuarioId;
  }
  return false;
}

async function lerDocFirestore(docName) {
  const res = await fetch(`${FIRESTORE_BASE_URL}/${docName}`, { cache: 'no-store' });
  if (!res.ok) return null;
  const doc = await res.json();
  const fields = doc?.fields;
  if (!fields) return null;
  if (typeof fields?.payload?.stringValue === 'string') {
    try {
      return JSON.parse(fields.payload.stringValue);
    } catch {}
  }
  return fromFirestoreFields(fields);
}

async function salvarDisparosServidor(hoje, chavesSet) {
  const payload = {
    data: hoje,
    chaves: Array.from(chavesSet).slice(-500),
    updatedAt: new Date().toISOString(),
  };
  await fetch(`${FIRESTORE_BASE_URL}/push_disparos`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        data: toFirestoreValue(payload.data),
        chaves: toFirestoreValue(payload.chaves),
        updatedAt: toFirestoreValue(payload.updatedAt),
      },
    }),
  });
}

export default async function handler(req, res) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = req.headers?.authorization || '';
    if (authHeader !== `Bearer ${cronSecret}`) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  }

  try {
    const { hoje, horaAtual, diaSemana } = obterDataHoraBrasilia();
    const isDiaUtil = diaSemana >= 1 && diaSemana <= 5;

    const [mainState, subDoc, disparosDoc] = await Promise.all([
      lerDocFirestore('dados'),
      lerDocFirestore('push_subscriptions'),
      lerDocFirestore('push_disparos'),
    ]);

    const tarefas = Array.isArray(mainState?.tarefas) ? mainState.tarefas : [];
    const subscriptions = Array.isArray(subDoc?.subscriptions) ? subDoc.subscriptions : [];
    const disparosHoje = new Set(
      disparosDoc?.data === hoje && Array.isArray(disparosDoc?.chaves) ? disparosDoc.chaves : [],
    );

    if (subscriptions.length === 0) {
      return res.status(200).json({ ok: true, hoje, horaAtual, enviados: 0, motivo: 'sem_inscricoes' });
    }

    let enviados = 0;
    let alterouDisparos = false;

    for (const item of subscriptions) {
      if (!item?.subscription || !isValidPushEndpoint(item.subscription.endpoint)) continue;
      const usuarioId = item.usuarioId || 'anon';

      const tarefasUsuario = tarefas.filter(
        (t) => !t.concluida && t.data <= hoje && isTarefaNotificavel(t, usuarioId === 'anon' ? null : usuarioId),
      );
      const atrasadas = tarefasUsuario.filter((t) => t.data < hoje);
      const hojeDiaInteiro = tarefasUsuario.filter(
        (t) => t.data === hoje && (t.diaInteiro || !t.horario),
      );
      const hojeComHorario = tarefasUsuario.filter(
        (t) => t.data === hoje && !t.diaInteiro && !!t.horario,
      );

      // 1. Segunda a Sexta: Resumo Matinal às 07:30 (Presença + Atrasadas + Dia Inteiro)
      const resumoKey = `${hoje}:${usuarioId}:resumo-matinal`;
      if (isDiaUtil && horaAtual >= '07:30' && !disparosHoje.has(resumoKey)) {
        const partes = ['Registre a presença dos funcionários na grade de hoje.'];
        if (atrasadas.length > 0) {
          partes.push(
            `${atrasadas.length} tarefa(s) em atraso: ${atrasadas
              .slice(0, 2)
              .map((t) => t.titulo)
              .join(', ')}.`,
          );
        }
        if (hojeDiaInteiro.length > 0) {
          partes.push(
            `${hojeDiaInteiro.length} lembrete(s) para hoje: ${hojeDiaInteiro
              .slice(0, 2)
              .map((t) => t.titulo)
              .join(', ')}.`,
          );
        }

        const r = await sendWebPushNotification(item.subscription, {
          title: 'Bom dia! Resumo Matinal CONSTRUTEC',
          body: partes.join(' '),
          tag: `resumo-matinal-${hoje}`,
          renotify: false,
          data: { url: '/equipe' },
        });
        if (r.ok) {
          enviados++;
          disparosHoje.add(resumoKey);
          atrasadas.forEach((t) => disparosHoje.add(`${hoje}:${usuarioId}:${t.id}`));
          hojeDiaInteiro.forEach((t) => disparosHoje.add(`${hoje}:${usuarioId}:${t.id}`));
          alterouDisparos = true;
        }
      }

      // 2. Sábado e Domingo: Sem resumo matinal de presença, apenas tarefas programadas para o fim de semana
      if (!isDiaUtil && horaAtual >= '07:30' && hojeDiaInteiro.length > 0) {
        for (const t of hojeDiaInteiro) {
          const tKey = `${hoje}:${usuarioId}:${t.id}`;
          if (disparosHoje.has(tKey)) continue;
          const r = await sendWebPushNotification(item.subscription, {
            title: `Lembrete CONSTRUTEC: ${t.titulo}`,
            body: t.observacoes ? `${t.titulo} — ${t.observacoes}` : t.titulo,
            tag: `tarefa-${t.id}-${hoje}`,
            renotify: false,
            data: { url: '/tarefas' },
          });
          if (r.ok) {
            enviados++;
            disparosHoje.add(tKey);
            alterouDisparos = true;
          }
        }
      }

      // 3. Todos os dias: Tarefas com horário específico (HH:mm)
      for (const t of hojeComHorario) {
        const tKey = `${hoje}:${usuarioId}:${t.id}`;
        if (horaAtual >= t.horario && !disparosHoje.has(tKey)) {
          const r = await sendWebPushNotification(item.subscription, {
            title: `Lembrete (${t.horario}): ${t.titulo}`,
            body: t.observacoes ? `${t.titulo} — ${t.observacoes}` : t.titulo,
            tag: `tarefa-hora-${t.id}-${hoje}-${t.horario}`,
            renotify: false,
            data: { url: '/tarefas' },
          });
          if (r.ok) {
            enviados++;
            disparosHoje.add(tKey);
            alterouDisparos = true;
          }
        }
      }
    }

    if (alterouDisparos) {
      await salvarDisparosServidor(hoje, disparosHoje).catch(() => {});
    }

    return res.status(200).json({
      ok: true,
      hoje,
      horaAtual,
      isDiaUtil,
      totalSubscriptions: subscriptions.length,
      enviados,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Cron error',
    });
  }
}
