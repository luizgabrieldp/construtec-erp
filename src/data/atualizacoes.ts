export type TagAtualizacao = 'Novo' | 'Melhoria' | 'Correção';

export interface PassoVisual {
  passo: number;
  titulo: string;
  descricao: string;
  icone: string;
  ondeEncontrar?: string;
  dica?: string;
}

export interface ItemMudanca {
  tag: TagAtualizacao;
  texto: string;
  detalhe?: string;
}

export interface ReleaseVersao {
  versao: string;
  dataPublicacao: string;
  dataIso: string;
  titulo: string;
  descricao: string;
  tags: TagAtualizacao[];
  mudancas: ItemMudanca[];
  passosVisuais: PassoVisual[];
}

export const ATUALIZACOES_SISTEMA: ReleaseVersao[] = [
  {
    versao: 'v2.1.0',
    dataPublicacao: '01 de Dezembro de 2026 às 05:15',
    dataIso: '2026-12-01T08:15:00Z',
    titulo: 'Web Push Real em Segundo Plano, Privacidade de Tarefas, Cards Mobile & Refinamento Visual Moderno',
    descricao:
      'Revisão completa de engenharia, segurança e experiência de uso da plataforma: Web Push real com agendamento contínuo no servidor, privacidade rigorosa nas tarefas pessoais, cards responsivos para Equipe e Folha no celular e modais na Top Layer.',
    tags: ['Novo', 'Melhoria', 'Correção'],
    mudancas: [
      {
        tag: 'Novo',
        texto: 'Web Push real com rotina automática contínua (cron a cada 10 minutos + resumo matinal às 07:30)',
        detalhe:
          'Coleções unificadas na nuvem (erp/dados, erp/push_subscriptions e erp/push_disparos) garantem entrega com idempotência sem repetição mesmo com navegador ou app fechado.',
      },
      {
        tag: 'Correção',
        texto: 'Privacidade e segmentação real de Tarefas ("Apenas para mim" vs. Delegadas)',
        detalhe:
          'Lembretes privados ("Apenas para mim") ficam estritamente restritos ao criador; tarefas delegadas notificam apenas o destinatário sem perda de acompanhamento na lista.',
      },
      {
        tag: 'Melhoria',
        texto: 'Blindagem de segurança, limpeza ao sair e persistência completa de Dados da Empresa',
        detalhe:
          'Removida chave VAPID hardcoded, endpoints validados contra SSRF, logout protegido limpa cache/Push no dispositivo compartilhado e empresaDetalhes sincroniza em múltiplos aparelhos.',
      },
      {
        tag: 'Melhoria',
        texto: 'Experiência mobile aprimorada com Cards para Equipe/Folha, desmarcar presença e confirmação de fase',
        detalhe:
          'Tocar novamente na presença ativa [1 | ½ | F] retorna para Pendente; confirmação ao mudar fase da obra evita toques acidentais; abas SegmentedTabs unificadas e seleção de texto liberada em modais.',
      },
      {
        tag: 'Melhoria',
        texto: 'Interface moderna com contrastes WCAG AA, Toasts na Top Layer e limpeza de pacotes/ativos legados',
        detalhe:
          'Adicionado tailwind-merge no helper cn(), Toaster em Top Layer (com ação Desfazer ao inativar colaborador), manifest PWA com orientação livre e remoção de gráficos/imagens órfãos.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Alertas Web Push às 07:30 e no Horário Exato',
        descricao:
          'Com as notificações ativadas em Configurações, o servidor dispara automaticamente o resumo matinal às 07:30 nos dias úteis e os lembretes pontuais de tarefas mesmo fora do app.',
        icone: 'Bell',
        ondeEncontrar: 'Menu lateral -> Configurações -> Notificações & PWA',
        dica: 'No iPhone/iPad, lembre-se de adicionar o app à Tela de Início pelo Safari antes de autorizar os avisos.',
      },
      {
        passo: 2,
        titulo: 'Privacidade Total em Lembretes Pessoais',
        descricao:
          'Tarefas marcadas como "Apenas para mim" aparecem exclusivamente para o próprio autor tanto na página de Tarefas quanto no widget do Dashboard e no sino de notificações.',
        icone: 'Shield',
        ondeEncontrar: 'Tarefas & Lembretes -> Nova Tarefa',
      },
      {
        passo: 3,
        titulo: 'Desmarcar Presença e Usar Cards Mobile na Equipe e Folha',
        descricao:
          'Na grade de frequência, clique novamente no botão ativo (1, ½ ou F) para limpar a marcação e voltar o colaborador para Pendente. No celular, Equipe e Folha exibem cartões táteis sem precisar rolar tabelas largas.',
        icone: 'Smartphone',
        ondeEncontrar: 'Equipe & Presença / Folha de Pagamento',
      },
      {
        passo: 4,
        titulo: 'Recibos com Chave Pix e Confirmação de Fase da Obra',
        descricao:
          'Os recibos individuais e exportações CSV da Folha agora incluem Telefone e Chave Pix do colaborador, e a troca de fase da obra pede confirmação rápida antes de gravar.',
        icone: 'CheckCircle2',
        ondeEncontrar: 'Folha de Pagamento / Dashboard & Obras',
      },
    ],
  },
  {
    versao: 'v2.0.1',
    dataPublicacao: '13 de Novembro de 2026 às 00:28',
    dataIso: '2026-11-13T03:28:00Z',
    titulo: 'Notificações Web Push (Padrão G1/MacMagazine), Resumo Matinal às 07:30 & Exclusão Protegida na Equipe',
    descricao:
      'Implementação de Web Push nativo com protocolo W3C VAPID (funcionando no celular e computador mesmo com a aba ou navegador fechados, como no G1 e MacMagazine), Resumo Matinal inteligente às 07:30 de segunda a sexta (lembrando de registrar a presença da equipe, tarefas atrasadas e atividades do dia), disparo individual no horário exato (HH:mm) para tarefas com hora marcada, e proteção contra cliques acidentais na tabela da Equipe movendo a ação Excluir exclusivamente para dentro do modal Editar Colaborador.',
    tags: ['Novo', 'Melhoria', 'Correção'],
    mudancas: [
      {
        tag: 'Melhoria',
        texto:
          'Botão "Excluir Colaborador" protegido exclusivamente dentro do modal Editar',
        detalhe:
          'Removido o botão Excluir da linha externa da tabela em Equipe & Presença para evitar cliques acidentais. Agora a exclusão fica visível apenas ao clicar em Editar (para Administradores), mantendo a confirmação de segurança, a trava de histórico contábil com opção "Desativar Agora" e sincronização multi-dispositivo.',
      },
      {
        tag: 'Novo',
        texto:
          'Web Push VAPID com navegador fechado (arquitetura G1 & MacMagazine)',
        detalhe:
          'Sincronização automática de assinatura PushManager (VAPID P-256) via Service Worker v7 e endpoints serverless (/api/push e /api/cron-notifications), permitindo que celular e computador recebam alertas mesmo com o navegador fechado.',
      },
      {
        tag: 'Novo',
        texto:
          'Resumo Matinal às 07:30 (Segunda a Sexta) e Fins de Semana Inteligentes',
        detalhe:
          'De segunda a sexta às 07:30, o sistema envia um Resumo Matinal único lembrando de apontar a presença dos funcionários e listando tarefas atrasadas e do dia inteiro. Sábados e domingos não disparam resumo matinal de presença, notificando apenas lembretes agendados para o fim de semana.',
      },
      {
        tag: 'Melhoria',
        texto:
          'Gatilhos de Horário Exato (HH:mm) para Tarefas com Hora Marcada',
        detalhe:
          'Atividades configuradas com horário específico disparam pontualmente no minuto agendado, tanto em segundo plano via Service Worker quanto via Web Push.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Exclusão Segura dentro de Editar Colaborador',
        descricao:
          'Na aba Equipe & Presença, clique em "Editar" no colaborador desejado. O botão "Excluir Colaborador" fica protegido no canto inferior esquerdo da janela de edição.',
        icone: 'Users',
        ondeEncontrar: 'Menu Lateral → Equipe & Presença → Editar',
        dica: 'Na tabela principal ficam apenas os botões rápidos de Editar e Desativar/Reativar.',
      },
      {
        passo: 2,
        titulo: 'Resumo Matinal de Segunda a Sexta às 07:30',
        descricao:
          'Nos dias úteis às 07:30, você recebe o lembrete para apontar a frequência da equipe junto com o resumo das tarefas atrasadas e do dia.',
        icone: 'Bell',
        ondeEncontrar: 'Notificações do Aparelho & Sino do Topo',
        dica: 'No sábado e no domingo o resumo matinal não incomoda você — apenas tarefas marcadas para o fim de semana são notificadas.',
      },
      {
        passo: 3,
        titulo: 'Alertas em Horário Específico com App Fechado',
        descricao:
          'Ao criar uma tarefa desmarcando "Dia inteiro" e escolhendo um horário (ex.: 14:30), o alerta tocará exatamente naquele horário mesmo com o navegador fechado.',
        icone: 'CheckSquare',
        ondeEncontrar: 'Tarefas & Lembretes → Nova Tarefa',
      },
    ],
  },
  {
    versao: 'v2.0.0',
    dataPublicacao: '12 de Novembro de 2026 às 23:42',
    dataIso: '2026-11-13T02:42:59Z',
    titulo: 'Design Industrial de Engenharia, Blindagem de Segurança & Novo Fluxo Operacional',
    descricao:
      'Grande atualização estrutural da plataforma CONSTRUTEC: reformulação visual completa com estética de engenharia limpa (substituindo efeitos ornamentais de IA por precisão tipográfica, contraste WCAG AA e paletas técnicas sóbrias); endurecimento de segurança e permissões (RBAC rigoroso para encarregados, criptografia PBKDF2 de senhas, isolamento pré-login/logout, sanitização contra XSS/CSV e cabeçalhos CSP); fluxo integrado de Baixa e Estorno de pagamentos diretamente na Folha (com recibos exclusivos para impressão/PDF, sem envio via WhatsApp); edição dos Dados da Empresa em Configurações; melhorias de usabilidade em campo e otimização de bundle com code-splitting.',
    tags: ['Novo', 'Melhoria', 'Correção'],
    mudancas: [
      {
        tag: 'Melhoria',
        texto:
          'Novo Design Industrial Limpo ("Zero Estética de IA") e Contraste WCAG AA',
        detalhe:
          'Remoção de partículas flutuantes, halos blur-3xl, gradientes spotlight de mouse e ícones rotativos. Os cartões de métricas adotaram filetes arquitetônicos, paleta técnica em âmbar/ardósia e contraste reforçado para uso sob luz solar.',
      },
      {
        tag: 'Novo',
        texto:
          'Baixa e Estorno de Pagamentos diretamente na Folha de Pagamento',
        detalhe:
          'Modais dedicados para registrar data e forma de pagamento ao dar baixa ou estornar lançamentos na própria Folha, mantendo recibos individuais e de empreiteiro focados em impressão/PDF limpo.',
      },
      {
        tag: 'Melhoria',
        texto:
          'Grade de Presença com estado neutro "Pendente", "Copiar último dia" e alvos de 44px no celular',
        detalhe:
          'Colaboradores sem apontamento no dia ficam em estado Pendente (sem falta presumida), com confirmação em diálogo acessível para copiar a frequência do dia anterior.',
      },
      {
        tag: 'Novo',
        texto:
          'Gestão de Dados da Empresa em Configurações & Controle de Acesso (RBAC)',
        detalhe:
          'Administradores agora editam Nome Fantasia, Razão Social, CNPJ, Endereço e Cidade diretamente em Configurações → Dados da Empresa, com refletimento imediato nos recibos impressos. Encarregados têm custos, orçamentos e CPFs ocultados com proteção em tela e mutação.',
      },
      {
        tag: 'Melhoria',
        texto:
          'Segurança Criptográfica, Sanitização HTML/CSV, Notificações Persistentes e Performance',
        detalhe:
          'Hash PBKDF2 WebCrypto com migração automática no login, limpeza segura de dados locais ao sair, proteção contra XSS em impressões e fórmulas em CSV, lembretes atrasados persistentes, modais no lugar de window.confirm, rotas em carregamento sob demanda e favicon vetorial leve.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Baixa e Estorno Direto na Folha',
        descricao:
          'Na aba Folha de Pagamento, clique em "Dar Baixa" para registrar a data e a forma de pagamento ou use "Estornar" se precisar desfazer uma quitação.',
        icone: 'CheckSquare',
        ondeEncontrar: 'Menu Lateral → Folha de Pagamento',
        dica: 'Os recibos individuais e de empreiteiro seguem otimizados para impressão e exportação em PDF.',
      },
      {
        passo: 2,
        titulo: 'Dados da Empresa Editáveis',
        descricao:
          'Acesse Configurações → Dados da Empresa (exclusivo para administradores) para atualizar Razão Social, CNPJ, endereço e telefone exibidos nos relatórios e recibos.',
        icone: 'Building2',
        ondeEncontrar: 'Menu Lateral → Configurações → Dados da Empresa',
      },
      {
        passo: 3,
        titulo: 'Apontamento em Campo com Estado Pendente',
        descricao:
          'Na Grade Semanal de Equipe & Presença, dias ainda não preenchidos permanecem como Pendente e você pode usar "Copiar último dia" para preencher rapidamente quem estiver pendente.',
        icone: 'Users',
        ondeEncontrar: 'Menu Lateral → Equipe & Presença',
        dica: 'Os botões de presença possuem área mínima de 44px no celular para toque rápido em obra.',
      },
      {
        passo: 4,
        titulo: 'Visual de Engenharia e Notificações Aprimoradas',
        descricao:
          'Explore os novos cartões com leitura de alto contraste no modo claro/escuro e acompanhe lembretes do dia e atrasados pelo sino do topo sem perder alertas já na primeira abertura.',
        icone: 'Bell',
        ondeEncontrar: 'Topo da Aplicação → Notificações & Dashboard',
      },
    ],
  },
  {
    versao: 'v1.8.7',
    dataPublicacao: '28 de Outubro de 2026 às 22:55',
    dataIso: '2026-10-28T22:55:00Z',
    titulo: 'Correção de Coordenadas da Marca d\'Água Sticky Viewport & Suporte a Tablet/iPad',
    descricao:
      'Correção importante no posicionamento do emblema flutuante nas tabelas longas (em especial a Grade de Presença da Equipe e Cadastro de Colaboradores): ajuste no ponto de ancoragem das coordenadas (0, 0) para eliminar a soma duplicada de offset que deslocava a marca d\'água para fora do campo de visão em telas com mais de 30 operários; inclusão de ResizeObserver para recalcular instantaneamente quando a lista de funcionários carrega; e captura global de eventos de rolagem para garantir funcionamento fluido e imediato tanto no computador quanto no tablet (iPad).',
    tags: ['Correção', 'Melhoria'],
    mudancas: [
      {
        tag: 'Correção',
        texto:
          'Correção da ancoragem de coordenadas da marca d\'água em tabelas extensas (Grade de Presença)',
        detalhe:
          'Eliminado o offset duplicado que fazia o emblema ser projetado abaixo da área visível em tabelas longas com dezenas de colaboradores.',
      },
      {
        tag: 'Melhoria',
        texto:
          'Compatibilidade aprimorada com tablets (iPad) e navegadores Safari/WebKit',
        detalhe:
          'Adicionada captura de eventos de rolagem em fase de captura global (capture: true) e ResizeObserver para sincronizar o centro da visão imediatamente ao carregar ou filtrar os colaboradores.',
      },
      {
        tag: 'Melhoria',
        texto:
          'Calibração de contraste da marca d\'água para melhor nitidez em telas de alta resolução',
        detalhe:
          'Opacidade ajustada para 0.065 no tema claro e 0.09 no tema escuro, garantindo visibilidade clara em qualquer monitor ou tablet sem interferir na leitura.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Visualização da Marca d\'Água na Equipe',
        descricao:
          'Acesse "Equipe & Presença" no computador ou tablet. O emblema oficial da CONSTRUTEC agora aparece nítido e perfeitamente centralizado na grade semanal desde o primeiro carregamento.',
        icone: 'Users',
        ondeEncontrar: 'Menu Lateral → Equipe & Presença',
        dica: 'A marca d\'água acompanha o centro da tela durante todo o scroll vertical.',
      },
      {
        passo: 2,
        titulo: 'Rolagem Fluida no Tablet (iPad)',
        descricao:
          'No tablet ou computador, role para cima e para baixo na tabela de presença e observe a fixação contínua no meio da tela.',
        icone: 'Sparkles',
        ondeEncontrar: 'Tabela de Presença e Cadastro da Equipe',
        dica: 'O ícone não se perde e respeita o início e fim da tabela.',
      },
    ],
  },
  {
    versao: 'v1.8.6',
    dataPublicacao: '28 de Outubro de 2026 às 22:45',
    dataIso: '2026-10-28T22:45:00Z',
    titulo: 'Marca d\'Água Dinâmica "Sticky Viewport" nas Tabelas & Listagens',
    descricao:
      'Inovação visual na apresentação corporativa da CONSTRUTEC: o emblema oficial agora permanece travado no centro visível da tela (viewport) tanto na movimentação vertical quanto na rolagem horizontal pelas colunas, acompanhando o usuário com fluidez a 120fps durante a rolagem de dezenas de colaboradores e dados, saindo suavemente apenas quando a tabela inicia ou termina. Implementado com aceleração gráfica em todas as grandes tabelas e listagens: Grade de Presença Semanal, Cadastro de Colaboradores, Lista de Obras, Fechamento de Folha, Extrato Financeiro e Lista de Tarefas.',
    tags: ['Novo', 'Melhoria'],
    mudancas: [
      {
        tag: 'Novo',
        texto:
          'Mecanismo de Marca d\'Água Sticky Viewport (permanece no centro da tela durante a rolagem)',
        detalhe:
          'O ícone da CONSTRUTEC não rola para fora nem fica preso no topo/fundo da tabela: ele fica cravado no meio visível da tela enquanto você navega vertical e lateralmente, sendo contido com precisão nos limites superior e inferior da tabela.',
      },
      {
        tag: 'Melhoria',
        texto:
          'Cobertura abrangente em todas as grandes tabelas e listagens operacionais',
        detalhe:
          'Ativado na Grade de Apontamento Semanal da Equipe, Cadastro de Colaboradores, Lista de Obras, Fechamento de Folha, Extrato Financeiro Unificado e Lista de Tarefas.',
      },
      {
        tag: 'Melhoria',
        texto:
          'Desempenho com aceleração de GPU e zero re-renders durante o scroll',
        detalhe:
          'Posicionamento calculado via transformações por hardware (translate3d) com IntersectionObserver passivo, garantindo 0% de uso de CPU quando a tabela está fora da tela e suavidade total em telas ProMotion de Mac e iPhone.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Marca d\'Água Centralizada na Grade de Presença',
        descricao:
          'Abra "Equipe & Presença" e role verticalmente pelos 31 operários. O emblema da CONSTRUTEC fica travado perfeitamente no centro da sua tela, sem variar com o movimento, ideal para capturas e mídias.',
        icone: 'Sparkles',
        ondeEncontrar: 'Menu Lateral → Equipe & Presença (Grade Semanal)',
        dica: 'Ao rolar horizontalmente pelos dias da semana, a logo também se mantém no meio da tela.',
      },
      {
        passo: 2,
        titulo: 'Contenção Suave no Início e Fim da Tabela',
        descricao:
          'Role até o início ou final da tabela e observe como o ícone é contido com precisão milimétrica, saindo naturalmente do viewport junto com a tabela.',
        icone: 'Building2',
        ondeEncontrar: 'Qualquer tabela ou lista longa do sistema',
        dica: 'O ícone nunca vaza para fora da área da tabela.',
      },
      {
        passo: 3,
        titulo: 'Presença em Todas as Telas e Listagens',
        descricao:
          'Confira a marca d\'água flutuante também na Lista de Obras, Cadastro da Equipe, Folha de Pagamento, Extrato e Tarefas.',
        icone: 'CheckSquare',
        ondeEncontrar: 'Obras, Folha, Extrato e Tarefas',
        dica: 'A identidade CONSTRUTEC permanece visível em qualquer ângulo de captura.',
      },
    ],
  },
  {
    versao: 'v1.8.5',
    dataPublicacao: '28 de Outubro de 2026 às 22:20',
    dataIso: '2026-10-28T22:20:00Z',
    titulo: 'Partículas Antigravity Dinâmicas, Marcas d\'Água em Grandes Tabelas & Emblema na Barra Lateral',
    descricao:
      'Aprimoramento estético e de alta fidelidade visual solicitado para divulgação institucional em mídia: introdução de marcas d\'água corporativas oficiais da CONSTRUTEC centralizadas diretamente dentro de grandes tabelas operacionais (Grade de Presença Semanal da Equipe, Cadastro de Colaboradores, Lista de Obras, Fechamento de Folha e Extrato Financeiro), garantindo visibilidade total do emblema mesmo com dezenas de linhas preenchidas em capturas de tela e vídeos; reposicionamento institucional na barra lateral, removendo o box com nome em cima do perfil do administrador e inserindo o emblema grandão translúcido como marca d\'água no espaço abaixo de Configurações; e refinamento espetacular das partículas interativas inspiradas no Google Antigravity com densidade ampliada, distribuição orbital com anéis concêntricos suaves e extensão do efeito aos cards de obras.',
    tags: ['Novo', 'Melhoria'],
    mudancas: [
      {
        tag: 'Novo',
        texto:
          'Marca d\'água oficial da CONSTRUTEC integrada diretamente nas grandes tabelas operacionais (Grade de Presença, Equipe, Obras, Folha e Extrato)',
        detalhe:
          'O emblema oficial agora fica centralizado e visível no fundo dos containers de grandes tabelas, permitindo capturar prints e mídias da frequência e dos dados sem que a logo fique encoberta pelas linhas preenchidas.',
      },
      {
        tag: 'Melhoria',
        texto:
          'Emblema grandão da CONSTRUTEC como marca d\'água translúcida na barra lateral abaixo de Configurações',
        detalhe:
          'Remoção do box textual com nome que ficava acima do perfil de administrador no rodapé, substituindo-o pelo emblema monumental translúcido posicionado de forma limpa e imponente no espaço livre abaixo do menu de configurações.',
      },
      {
        tag: 'Novo',
        texto:
          'Partículas interativas estilo Google Antigravity de alta densidade e extensão aos cards de obras',
        detalhe:
          'Campo de partículas calibrado com dezenas de elementos em órbitas elípticas concêntricas com física fluida de dispersão magnética e retorno suave, agora ativo tanto nos StatCards quanto nos cards de Obras.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Marca d\'Água na Grade de Presença e Grandes Tabelas',
        descricao:
          'Acesse "Equipe & Presença" e observe o emblema monumental da CONSTRUTEC centralizado como marca d\'água na grade semanal e na tabela de colaboradores. Os dados permanecem 100% legíveis enquanto a marca fica nítida em qualquer print para mídia.',
        icone: 'Sparkles',
        ondeEncontrar: 'Menu Lateral → Equipe & Presença (Grade Semanal e Cadastro)',
        dica: 'O mesmo efeito está presente na tabela de Lista de Obras, Fechamento de Folha e Extrato.',
      },
      {
        passo: 2,
        titulo: 'Emblema Grandão na Barra Lateral',
        descricao:
          'Observe a barra lateral esquerda: o box textual acima do administrador foi removido, e o ícone grandão da CONSTRUTEC surge como marca d\'água elegante no espaço livre abaixo de Configurações.',
        icone: 'Building2',
        ondeEncontrar: 'Menu Lateral Esquerdo (Desktop e Mobile Drawer)',
        dica: 'O design fica mais limpo, moderno e com identidade institucional marcante.',
      },
      {
        passo: 3,
        titulo: 'Partículas Antigravity nos Cards de Obras',
        descricao:
          'Vá para o menu "Obras" no modo de exibição em Cards e passe o cursor do mouse sobre qualquer card. Uma nuvem viva de partículas coloridas reagirá magneticamente ao movimento do ponteiro com física fluida.',
        icone: 'Sparkles',
        ondeEncontrar: 'Menu Lateral → Obras (Modo Cards)',
        dica: 'A física é otimizada com 0% de uso de CPU quando o mouse se afasta do card.',
      },
    ],
  },
  {
    versao: 'v1.8.4',
    dataPublicacao: '28 de Outubro de 2026 às 21:40',
    dataIso: '2026-10-28T21:40:00Z',
    titulo: 'Identidade Visual Reforçada: Marcas d\'Água & Selos Institucionais para Mídia',
    descricao:
      'Reforço na presença institucional da marca CONSTRUTEC em todo o sistema. Introdução de marca d\'água monumental translúcida nas áreas operacionais e no Dashboard para captura de prints e gravações corporativas para redes sociais com proteção de autoria; selos institucionais oficiais com localização Petrolina - PE integrados no rodapé dos menus laterais desktop e mobile; e marcas d\'água oficiais translúcidas e cabeçalhos refinados em todos os recibos individuais e de empreiteiros para impressão e geração de PDF.',
    tags: ['Novo', 'Melhoria'],
    mudancas: [
      {
        tag: 'Novo',
        texto:
          'Marca d\'água monumental translúcida da CONSTRUTEC integrada no fundo das telas e no Dashboard, perfeita para captura de prints e divulgação em mídias sociais',
        detalhe:
          'O emblema oficial da construtora agora fica suavemente visível ao fundo das telas sem interferir na leitura ou cliques, ideal para gravar stories, reels e capturar telas para envio a clientes e redes sociais.',
      },
      {
        tag: 'Novo',
        texto:
          'Selo institucional oficial da CONSTRUTEC com localização Petrolina - PE integrado no rodapé da barra lateral de menus (Sidebar e Mobile Drawer)',
        detalhe:
          'Novo badge corporativo oficial posicionado na base dos menus de navegação desktop e celular, exibindo o emblema de alta resolução e a assinatura de Petrolina - PE com indicador ativo.',
      },
      {
        tag: 'Melhoria',
        texto:
          'Marca d\'água oficial translúcida e cabeçalho refinado em todos os recibos individuais e de empreiteiros para impressão e PDF',
        detalhe:
          'Todos os recibos e comprovantes emitidos na Folha de Pagamento passam a contar com a marca d\'água oficial translúcida centralizada na folha A4 e cabeçalho institucional corporativo completo.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Marca d\'Água Monumental de Fundo',
        descricao:
          'Navegue por qualquer tela do sistema ou pelo Dashboard e observe o emblema oficial CONSTRUTEC no fundo. Ideal para gravar vídeos e tirar prints para Instagram e WhatsApp com a marca sempre presente.',
        icone: 'Sparkles',
        ondeEncontrar: 'Fundo de todas as telas operacionais e Dashboard',
        dica: 'A marca d\'água é 100% translúcida e não interfere em nenhum botão, clique ou rolagem de página.',
      },
      {
        passo: 2,
        titulo: 'Selo Institucional no Menu Desktop',
        descricao:
          'Na barra lateral de navegação no computador, confira o selo oficial com emblema e identificação Petrolina - PE no rodapé, que se adapta automaticamente quando o menu é recolhido.',
        icone: 'Building2',
        ondeEncontrar: 'Rodapé do Menu Lateral Esquerdo (Desktop)',
        dica: 'Ao recolher o menu, passe o mouse sobre o selo para visualizar as informações completas.',
      },
      {
        passo: 3,
        titulo: 'Selo Oficial no Menu Mobile',
        descricao:
          'No smartphone ou tablet, abra o menu lateral clicando no ícone do cabeçalho para visualizar o selo da CONSTRUTEC posicionado acima do botão de saída.',
        icone: 'Smartphone',
        ondeEncontrar: 'Menu de Navegação em Dispositivos Móveis',
        dica: 'Garante a autoridade corporativa em qualquer tamanho de tela.',
      },
      {
        passo: 4,
        titulo: 'Marca d\'Água nos Recibos e Impressões PDF',
        descricao:
          'Ao emitir recibos individuais ou do empreiteiro na Folha de Pagamento, cada página A4 impressa ou salva em PDF exibe a marca d\'água oficial da CONSTRUTEC ao centro.',
        icone: 'Printer',
        ondeEncontrar: 'Menu Folha > Recibos > Imprimir / Salvar PDF',
        dica: 'As assinaturas e valores permanecem com legibilidade impecável sobre a marca.',
      },
      {
        passo: 5,
        titulo: 'Exportação do Guia v1.8.4 em PDF',
        descricao:
          'Exporte este guia completo em PDF para manter seu time alinhado com os novos padrões visuais e institucionais da empresa.',
        icone: 'Printer',
        ondeEncontrar: 'Rodapé deste modal > Exportar em PDF',
        dica: 'O layout é pré-formatado para folha A4 limpa e profissional.',
      },
    ],
  },
  {
    versao: 'v1.8.3',
    dataPublicacao: '27 de Outubro de 2026 às 23:45',
    dataIso: '2026-10-27T23:45:00Z',
    titulo: 'Gestão Contínua de Tarefas Atrasadas, Exclusão Ágil & Notificações em Segundo Plano',
    descricao:
      'Aprimoramento abrangente no ciclo de vida de tarefas operacionais com persistência e destaque contínuo de tarefas atrasadas no Dashboard, Central de Notificações e Lista Geral; exclusão ágil de tarefas diretamente pelo widget da tela inicial e popover de notificações; e aprimoramento do Service Worker com suporte estendido para PWA na tela de início (iOS/Android) para recebimento de alertas com o app fechado ou em segundo plano.',
    tags: ['Novo', 'Melhoria', 'Correção'],
    mudancas: [
      {
        tag: 'Melhoria',
        texto:
          'Tarefas e Lembretes contínuos: qualquer tarefa não realizada na data prevista passa automaticamente para o status \'Atrasada\' e permanece em destaque no topo das listas dia após dia, nunca sumindo até que seja marcada como feita ou excluída',
        detalhe:
          'Tarefas atrasadas agora são acumulativas e continuam visíveis na aba "Hoje / Urgentes", no widget da tela inicial e no popover de notificações, calculando os dias de atraso e exigindo resolução ativa da equipe.',
      },
      {
        tag: 'Novo',
        texto:
          'Botão de exclusão rápida de tarefas no widget do Dashboard e na Central de Notificações com confirmação ágil',
        detalhe:
          'Agora é possível excluir tarefas diretamente a partir do widget na tela inicial ou pelo popover do sino no cabeçalho com confirmação ágil, sem necessidade de navegar até a tela completa de edição.',
      },
      {
        tag: 'Melhoria',
        texto:
          'Notificações nativas em segundo plano: aprimoramento no Service Worker com suporte a PWA instalado na tela de início (iOS/Android), garantindo recebimento de alertas com o app fechado ou em segundo plano',
        detalhe:
          'O Service Worker agora conta com canais de push e suporte a background sync em PWAs instalados, além de card explicativo com orientações claras para dispositivos Apple iOS e botão de teste de notificação.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Tarefas Atrasadas Sempre Visíveis e Acumulativas',
        descricao:
          'Se uma tarefa não foi concluída na data estipulada, ela não se perde: continua em destaque vermelho no topo da lista do dia e do Dashboard com contagem de dias de atraso.',
        icone: 'AlertCircle',
        ondeEncontrar: 'Menu Lateral > Tarefas (aba Hoje / Urgentes) e Dashboard',
        dica: 'A tarefa só sai da listagem ativa se você marcá-la como concluída ou se optar por excluí-la.',
      },
      {
        passo: 2,
        titulo: 'Exclusão Ágil no Widget do Dashboard',
        descricao:
          'No painel inicial, visualize a tarefa e clique no ícone da lixeira para remover tarefas desnecessárias na hora com confirmação ágil.',
        icone: 'Trash2',
        ondeEncontrar: 'Tela Inicial (Dashboard) > Widget Tarefas & Lembretes',
        dica: 'Ideal para limpar rapidamente pendências canceladas sem abrir formulários modais.',
      },
      {
        passo: 3,
        titulo: 'Exclusão e Conclusão Direto pelo Sino',
        descricao:
          'Abra a Central de Notificações no topo para visualizar todas as pendências e tarefas atrasadas, podendo concluir ou excluir com um clique.',
        icone: 'Bell',
        ondeEncontrar: 'Cabeçalho Superior > Ícone de Sino > Lembretes & Tarefas',
        dica: 'O contador de notificações reflete as pendências em tempo real.',
      },
      {
        passo: 4,
        titulo: 'Notificações em Segundo Plano com PWA',
        descricao:
          'Em Configurações > Notificações & PWA, confira instruções para adicionar o app à Tela de Início no iPhone/iPad e Android para receber alertas com a tela bloqueada.',
        icone: 'Smartphone',
        ondeEncontrar: 'Menu Lateral > Configurações > Notificações & PWA',
        dica: 'Utilize o botão "Testar Notificação Agora" para validar as notificações em segundo plano no seu aparelho.',
      },
      {
        passo: 5,
        titulo: 'Exportação do Guia v1.8.3 em PDF',
        descricao:
          'Imprima ou exporte este guia completo em PDF para distribuir o treinamento de uso e procedimentos com toda a equipe do canteiro.',
        icone: 'Printer',
        ondeEncontrar: 'Rodapé deste modal > Exportar em PDF',
        dica: 'A formatação A4 limpa oculta cabeçalhos e menus, gerando um documento pronto para impressão.',
      },
    ],
  },
  {
    versao: 'v1.8.2',
    dataPublicacao: '27 de Outubro de 2026 às 23:10',
    dataIso: '2026-10-27T23:10:00Z',
    titulo: 'Notificação Automática de Novas Versões & Leitura Inteligente sem Cliques Extras',
    descricao:
      'Disparo automático de notificação nativa (push web e toast in-app) sempre que uma nova versão do CONSTRUTEC for publicada; leitura inteligente de notificações ao visualizar a Central no sino ou ao navegar pela página de tarefas e aba de atualizações, zerando badges sem exigir cliques manuais em botões; e correção no isolamento de leitura com armazenamento individual per-user no dispositivo.',
    tags: ['Novo', 'Melhoria', 'Correção'],
    mudancas: [
      {
        tag: 'Novo',
        texto:
          'Disparo automático de notificação nativa (push web / toast) aos usuários quando uma nova atualização do aplicativo for publicada',
        detalhe:
          'O sistema agora verifica a versão do sistema automaticamente no boot e dispara push notification no navegador e toast in-app avisando os colaboradores sobre as novidades publicadas.',
      },
      {
        tag: 'Melhoria',
        texto:
          'Leitura inteligente ao visualizar: ao abrir a Central de Notificações no topo ou acessar a página de Tarefas e a aba de Atualizações, as notificações correspondentes já são consideradas lidas automaticamente, limpando o badge vermelho sem exigir que o usuário clique em "Marcar como lida"',
        detalhe:
          'Fluxo mais ágil e natural: basta abrir o popover do sino ou entrar nas telas de tarefas e novidades para que o contador de pendências seja zerado na hora.',
      },
      {
        tag: 'Correção',
        texto:
          'Varredura geral de ciclo de vida das notificações: sincronização de leitura com o localStorage per-user, evitando contaminação entre contas no mesmo dispositivo',
        detalhe:
          'Chaves de leitura no armazenamento local agora são estritamente isoladas por ID do usuário conectado, impedindo que acessos compartilhados no mesmo aparelho herdem o estado de leitura de outro colaborador.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Notificação Automática de Novas Atualizações',
        descricao:
          'Sempre que uma nova atualização for ao ar, você receberá instantaneamente uma notificação nativa e um aviso toast no rodapé da aplicação.',
        icone: 'Bell',
        ondeEncontrar: 'Ao carregar a plataforma ou após novas publicações',
        dica: 'O aviso traz o resumo das novidades para manter toda a equipe alinhada com as melhorias.',
      },
      {
        passo: 2,
        titulo: 'Leitura Inteligente ao Abrir a Central de Notificações',
        descricao:
          'Ao clicar no ícone de sino no cabeçalho superior, todas as notificações visíveis são marcadas como lidas na hora, limpando o badge vermelho imediatamente.',
        icone: 'MousePointerClick',
        ondeEncontrar: 'Cabeçalho Superior > Ícone de Sino (Central de Notificações)',
        dica: 'Você não precisa mais clicar em "Marcar todas como lidas" para apagar o indicador.',
      },
      {
        passo: 3,
        titulo: 'Marcação Automática em Tarefas e Atualizações',
        descricao:
          'Ao navegar até a tela de Tarefas ou a aba de Atualizações em Configurações, as notificações relacionadas são marcadas como visualizadas automaticamente.',
        icone: 'CheckSquare',
        ondeEncontrar: 'Menu Lateral > Tarefas e Configurações > Atualizações',
        dica: 'A sincronização em tempo real atualiza o sino no topo sem precisar recarregar a página.',
      },
      {
        passo: 4,
        titulo: 'Isolamento de Leitura por Conta de Usuário',
        descricao:
          'O histórico de itens lidos é armazenado de forma individualizada para cada conta de administrador ou encarregado no mesmo aparelho.',
        icone: 'Users',
        ondeEncontrar: 'Central de Notificações em ambientes multiusuário',
        dica: 'Cada profissional no canteiro mantém suas notificações intactas e personalizadas.',
      },
      {
        passo: 5,
        titulo: 'Exportação do Guia v1.8.2 em PDF',
        descricao:
          'Na aba de Atualizações, clique em "Exportar Passo a Passo" para gerar o documento formatado para impressão ou envio por PDF aos mestres e encarregados.',
        icone: 'Printer',
        ondeEncontrar: 'Configurações > Aba Atualizações > Versão v1.8.2 > Exportar',
        dica: 'Ideal para imprimir ou enviar via WhatsApp para a equipe de campo.',
      },
    ],
  },
  {
    versao: 'v1.8.1',
    dataPublicacao: '27 de Outubro de 2026 às 22:20',
    dataIso: '2026-10-27T22:20:00Z',
    titulo: 'Notificações In-App no Topo, Destinatários de Lembretes & Ajustes em Obras',
    descricao:
      'Nova Central de Notificações In-App com ícone de sino no topo do sistema para acesso instantâneo a lembretes do dia e novidades da plataforma sem depender de autorização do navegador; sistema completo de atribuição de tarefas e lembretes para destinatários específicos (eu mesmo, todos os usuários ou administradores/encarregados selecionados); remoção total de máquinas e locações de Obras; e histórico de atualizações padronizado.',
    tags: ['Novo', 'Melhoria', 'Correção'],
    mudancas: [
      {
        tag: 'Novo',
        texto:
          'Central de Notificações In-App com ícone de sino no topo do sistema, mostrando lembretes pendentes, tarefas atribuídas e avisos de novas versões sem depender de permissões do navegador',
        detalhe:
          'Acesse rapidamente no topo direito da tela todas as pendências de hoje e avisos de atualizações com badges visuais e atalhos rápidos para conclusão.',
      },
      {
        tag: 'Novo',
        texto:
          'Atribuição de Lembretes e Tarefas por Usuário (Eu mesmo / Todos os usuários / Usuário específico com conta de Administrador ou Encarregado)',
        detalhe:
          'Direcione cada tarefa para quem realmente precisa executá-la, garantindo que o alerta seja disparado para a pessoa certa no canteiro ou escritório.',
      },
      {
        tag: 'Correção',
        texto: 'Remoção completa de máquinas e locações do módulo de Obras',
        detalhe:
          'Interface e orçamentos de obras despoluídos, mantendo o foco exclusivo em materiais, mão de obra e serviços essenciais.',
      },
      {
        tag: 'Melhoria',
        texto: 'Histórico de Atualizações padronizado a partir da v1.7.0',
        detalhe:
          'Visualização limpa e documentada no formato de aplicativo profissional, pronta para exportação ilustrada em PDF.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Acessar a Central de Notificações In-App no Topo',
        descricao:
          'Clique no ícone de sino no canto superior direito (ao lado do status de conexão) para abrir o painel de lembretes pendentes de hoje e avisos de novas versões.',
        icone: 'Bell',
        ondeEncontrar: 'Cabeçalho Superior > Ícone de Sino (ao lado do indicador de conexão)',
        dica: 'O badge vermelho indica a quantidade de notificações não lidas ou pendências atribuídas a você.',
      },
      {
        passo: 2,
        titulo: 'Atribuir Destinatário ao Criar ou Editar Tarefas',
        descricao:
          "No formulário de Tarefas, selecione o 'Destinatário do Lembrete': apenas para você, para todos os usuários com conta ou para um profissional específico.",
        icone: 'Users',
        ondeEncontrar: "Menu Principal > Tarefas > 'Nova Tarefa' > Campo 'Destinatário do Lembrete'",
        dica: 'Ao atribuir a um encarregado ou administrador específico, o lembrete programado alertará diretamente aquele usuário.',
      },
      {
        passo: 3,
        titulo: 'Identificar Responsáveis na Lista de Tarefas',
        descricao:
          "Cada tarefa na listagem agora exibe uma tag sutil indicando se foi designada 'Para todos' ou para um responsável específico com ícone de usuário.",
        icone: 'CheckSquare',
        ondeEncontrar: 'Menu Principal > Tarefas > Lista de Atividades',
        dica: 'Utilize o filtro de busca para encontrar rapidamente tarefas atribuídas a determinados colaboradores.',
      },
      {
        passo: 4,
        titulo: 'Concluir Tarefas Diretamente pelo Sino de Notificações',
        descricao:
          'No popover do sino, clique no botão de marcar como concluída para dar baixa na pendência imediatamente, sem precisar sair da tela atual.',
        icone: 'CheckCircle2',
        ondeEncontrar: 'Central de Notificações (Sino) > Aba de Lembretes > Botão de Concluir',
        dica: 'Ao concluir ou clicar em "Marcar todas como lidas", o contador vermelho é zerado automaticamente.',
      },
      {
        passo: 5,
        titulo: 'Exportar o Guia de Novidades v1.8.1 em PDF',
        descricao:
          "Na aba 'Configurações > Atualizações', clique em 'Passo a Passo Visual' da versão v1.8.1 e depois em 'Imprimir / Salvar em PDF' para compartilhar as novidades.",
        icone: 'Printer',
        ondeEncontrar: "Configurações > Aba 'Atualizações' > Versão v1.8.1",
        dica: 'A formatação é otimizada para impressão física ou envio por WhatsApp.',
      },
    ],
  },
  {
    versao: 'v1.8.0',
    dataPublicacao: '27 de Outubro de 2026 às 21:00',
    dataIso: '2026-10-27T21:00:00Z',
    titulo: 'Ordenação Inteligente de Obras & Equipe e Central de Atualizações',
    descricao:
      'Nova experiência de visualização flexível em Obras com alternador entre Cards e Lista em tabela compacta; ordenação multifatorial por prazos, status e entrega; cabeçalhos clicáveis e interativos na gestão de colaboradores; grade de presença semanal com ordenação alfabética automática; e a nova Central de Atualizações com exportação de passo a passo ilustrado em PDF.',
    tags: ['Novo', 'Melhoria'],
    mudancas: [
      {
        tag: 'Novo',
        texto: 'Modo de visualização em Lista em Obras',
        detalhe:
          'Alterne entre a grade tradicional de cards e uma tabela limpa e compacta com colunas de cliente, responsável/arquiteto, fase atual, status e progresso de prazo decorrido.',
      },
      {
        tag: 'Melhoria',
        texto: 'Ordenação de Obras por múltiplos critérios operacionais',
        detalhe:
          'Ordene obras por nome (A-Z e Z-A), status (Andamento -> Planejamento -> Pausada -> Concluída), prazo mais próximo de finalizar, maior prazo decorrido ou previsão de entrega.',
      },
      {
        tag: 'Melhoria',
        texto: 'Cabeçalhos ordenáveis na tabela da Equipe com setinhas interativas',
        detalhe:
          'Clique em qualquer coluna (Colaborador A-Z/Z-A, Função, Remuneração maior/menor, Obra padrão e Status) para reordenar com setinhas interativas instantaneamente.',
      },
      {
        tag: 'Melhoria',
        texto: 'Grade semanal de presença ordenada alfabeticamente',
        detalhe:
          'A lista de colaboradores no apontamento de frequência é automaticamente ordenada de A a Z considerando apelido ou nome para agilizar a chamada em campo.',
      },
      {
        tag: 'Novo',
        texto: 'Central de Atualizações com histórico e exportação de Passo a Passo',
        detalhe:
          'Acompanhe todas as novidades com changelog no padrão de lojas de aplicativos e exporte guias passo a passo ilustrados em PDF pronto para compartilhar com a equipe e clientes.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Alternar entre Cards e Lista em Obras',
        descricao:
          "Na página de 'Obras', utilize os botões de alternância no canto superior direito da barra de filtros para alternar instantaneamente entre os cards visuais e a tabela de lista compacta.",
        icone: 'LayoutGrid',
        ondeEncontrar: "Menu Principal > Obras & Empreendimentos (topo direito da barra de busca)",
        dica: 'A visão em lista é perfeita para telas menores ou para conferir rapidamente cliente, arquiteto e prazo de muitas obras ao mesmo tempo.',
      },
      {
        passo: 2,
        titulo: 'Ordenar as Obras por Prazo, Status ou Nome',
        descricao:
          "No seletor de ordenação de Obras, escolha o critério desejado: ordem alfabética (A-Z ou Z-A), por status operacional, por proximidade de entrega ou prazo decorrido.",
        icone: 'ArrowUpDown',
        ondeEncontrar: "Menu Principal > Obras > Seletor 'Ordenar'",
        dica: "A opção 'Mais Próxima de Finalizar' coloca no topo as obras com prazo iminente para foco prioritário da gestão.",
      },
      {
        passo: 3,
        titulo: 'Ordenar Colaboradores com 1 Clique na Tabela',
        descricao:
          "Na página de 'Equipe', role até a tabela de 'Cadastro de Colaboradores' e clique em qualquer cabeçalho de coluna para inverter a ordenação entre A-Z, maior remuneração ou profissionais ativos.",
        icone: 'Users',
        ondeEncontrar: "Menu Principal > Equipe > Tabela 'Cadastro de Colaboradores'",
        dica: 'As setinhas interativas (▲ / ▼) mostram o sentido da ordenação ativa de forma clara e visual.',
      },
      {
        passo: 4,
        titulo: 'Conferência Rápida na Grade Semanal de Presença',
        descricao:
          'A grade semanal de frequência organiza automaticamente os profissionais em ordem alfabética (respeitando apelido se houver), tornando a chamada diária rápida e sem confusão.',
        icone: 'CheckSquare',
        ondeEncontrar: "Menu Principal > Equipe > 'Frequência Semanal'",
        dica: 'Mesmo aplicando filtros por obra ou função, a ordenação alfabética é preservada.',
      },
      {
        passo: 5,
        titulo: 'Exportar o Guia de Novidades em PDF Formatado',
        descricao:
          "Na aba 'Configurações > Atualizações', clique em 'Ver Passo a Passo Visual' na versão desejada e depois em 'Imprimir / Salvar em PDF' para gerar o documento formatado sem cabeçalhos do sistema.",
        icone: 'Printer',
        ondeEncontrar: "Configurações > Aba 'Atualizações' > Botão 'Exportar Passo a Passo'",
        dica: 'O PDF gerado é limpo e ideal para impressão em papel A4 ou envio direto via WhatsApp para mestres de obras e clientes.',
      },
    ],
  },
  {
    versao: 'v1.7.2',
    dataPublicacao: '26 de Outubro de 2026 às 18:30',
    dataIso: '2026-10-26T18:30:00Z',
    titulo: 'Sincronização Multi-Dispositivo Resiliente & Relógio Monotônico',
    descricao:
      'Aprimoramentos profundos no motor de sincronização em tempo real na nuvem para suportar múltiplos dispositivos simultâneos (iPhones, iPads e computadores) com relógios descalibrados (Clock Skew), evitando sobrescritas acidentais.',
    tags: ['Melhoria', 'Correção'],
    mudancas: [
      {
        tag: 'Melhoria',
        texto: 'Relógio Lógico Monotônico para múltiplos dispositivos',
        detalhe:
          'Garante que edições simultâneas feitas no canteiro e no escritório nunca percam informações nem sejam descartadas por atraso de relógio dos aparelhos.',
      },
      {
        tag: 'Correção',
        texto: 'Tratamento de latência e conexão intermitente no canteiro',
        detalhe:
          'Fila offline aprimorada com reconciliação imediata assim que a internet 4G/5G for restabelecida.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Uso Simultâneo no Celular e Tablet',
        descricao:
          'Abra o sistema no iPhone no canteiro de obras e no iPad no escritório; os dados se sincronizam automaticamente em segundo plano.',
        icone: 'Smartphone',
        ondeEncontrar: 'Disponível automaticamente em todos os dispositivos conectados',
        dica: 'Você pode trabalhar normalmente mesmo quando o sinal de celular estiver fraco.',
      },
      {
        passo: 2,
        titulo: 'Sincronização Automática ao Reconectar',
        descricao:
          'Ao retornar à área com internet, o sistema envia todas as marcações pendentes de forma segura sem risco de perda.',
        icone: 'CloudCheck',
        ondeEncontrar: 'Indicador de status no topo da aplicação',
        dica: 'O ícone de status de nuvem confirma quando todos os dados estão 100% atualizados.',
      },
    ],
  },
  {
    versao: 'v1.7.0',
    dataPublicacao: '24 de Outubro de 2026 às 14:15',
    dataIso: '2026-10-24T14:15:00Z',
    titulo: 'StatCards Navegáveis no Dashboard & Atalhos Operacionais',
    descricao:
      'Os cartões de métricas do Dashboard agora são interativos com feedback tátil no celular, permitindo navegar com 1 toque para as telas de Obras e Equipe.',
    tags: ['Novo', 'Melhoria'],
    mudancas: [
      {
        tag: 'Novo',
        texto: 'Navegação por 1 toque nos StatCards do Dashboard',
        detalhe:
          'Cards de Obras Ativas, Em Campo, Faltas Hoje e Prazo Médio levam diretamente para suas respectivas áreas com foco operacional imediato.',
      },
      {
        tag: 'Melhoria',
        texto: 'Feedback tátil e acessibilidade móvel',
        detalhe:
          'Transições suaves, tags semânticas para leitores de tela e áreas de clique otimizadas para dedos no celular.',
      },
    ],
    passosVisuais: [
      {
        passo: 1,
        titulo: 'Toque nos Cards de Presença do Dashboard',
        descricao:
          "Toque no card 'Em Campo' ou 'Faltas Hoje' na tela inicial para ir instantaneamente para a grade da equipe conferir o apontamento.",
        icone: 'Touchpad',
        ondeEncontrar: "Tela Inicial > Dashboard > Cards superiores",
        dica: 'Evita navegar por menus quando você precisa agir rápido no início da manhã.',
      },
      {
        passo: 2,
        titulo: 'Acesso Rápido a Obras Ativas',
        descricao:
          "Toque no card 'Obras Ativas' para ver a lista completa de canteiros em execução.",
        icone: 'Building2',
        ondeEncontrar: "Dashboard > Card 'Obras Ativas'",
        dica: 'O card exibe o número de canteiros ativos e o total de obras em planejamento.',
      },
    ],
  },
];

export const HISTORICO_ATUALIZACOES = ATUALIZACOES_SISTEMA;

