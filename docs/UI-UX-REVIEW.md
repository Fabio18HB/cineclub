# Revisão de UI/UX do Cineclub — 29/10/2026

## Escopo e método
Revisão do código das telas e ações, testes automatizados dos fluxos e verificação interativa no navegador. Foco em resposta ao toque, histórico, carregamento, organização, consistência e apresentação dos diretores. Nenhum teste em aparelho Android ou iOS físico foi realizado. Não se trata de uma medição de desempenho em hardware móvel nem de teste com usuários.

## Problemas encontrados e mudanças implementadas

| Prioridade | Problema | Mudança e resultado esperado |
|---|---|---|
| Alta | As abas só alteravam o estado React. O botão do sistema não tinha uma tela interna para retornar. | Histórico integrado às abas, filmes, formulários, menu, filtros, perfil de amigo e painéis de conversa. Back restaura o estado anterior; na primeira tela o sistema mantém seu comportamento normal. |
| Alta | Favoritar/assistido/quero assistir só mudavam depois da gravação e de novas consultas. | Mudança visual imediata, bloqueio de submissões duplicadas e reversão se ocorrer erro. Confirmação pela consulta ao servidor. |
| Alta | Cada atualização após uma ação consultava o perfil e depois todo o estado. | Reutilização do usuário já carregado nas atualizações comuns. Perfil e sessão são consultados novamente no login, logout, edição do perfil e exclusão da conta. |
| Alta | Respostas atrasadas de um filme podiam sobrescrever outro filme aberto em seguida. | Controle de geração da requisição; respostas obsoletas são ignoradas. Carregamento e erro explícitos. |
| Média | Todos os filtros aguardavam 350 ms artificiais; alternar telas repetia consultas. | Atraso somente durante digitação, cache curto e limitado por consulta/página, pausa das consultas ao catálogo em telas que não o utilizam. |
| Média | Atualização de conversas continuava em segundo plano e podia sobrepor requisições. | Pausa com documento oculto, no máximo uma consulta periódica em andamento, pausa durante gravações e reutilização de arrays quando os dados não mudam. |
| Média | Faltava indicação consistente durante gravações. | Indicador discreto de processamento e botões desabilitados nas ações de coleção; navegação continua disponível. |
| Média | Diretores eram representados principalmente por iniciais e uma contagem da seleção de demonstração. | Cards com retratos reais, nomes e obras conhecidas; perfil com foto, local de nascimento, biografia expansível, seguir e filmografia em ordem de lançamento. |
| Média | Uma consulta vazia podia parecer travada. | Estados de carregamento, nenhum resultado, falha e tentar novamente para diretores e catálogo. |

## Organização e hierarquia visual

- **Home:** mantém a entrada na conta e as ações principais. O catálogo em carregamento e a falha agora são identificáveis. Próxima melhoria sugerida: reduzir a repetição entre o destaque e a seção de populares e usar o espaço para continuar a lista pessoal.
- **Catálogo:** busca e filtros permanecem juntos, com paginação incremental. Próxima melhoria sugerida: chips dos filtros ativos e contagem total informada pela API para distinguir o total encontrado dos itens carregados.
- **Filme:** direção, elenco, avaliação, ações pessoais e onde assistir continuam agrupados por tarefa. A consulta dos detalhes tem retorno visível. Próxima melhoria sugerida: reduzir a altura do cabeçalho no celular e aproximar “Quero assistir” do título.
- **Conversas:** tela inteira e ações no cabeçalho preservadas. O botão de voltar da interface utiliza o histórico quando disponível. Eventos e informações fazem parte do histórico. Próxima melhoria sugerida: pesquisar o histórico de mensagens e indicar mensagens pendentes de envio individualmente.
- **Amigos:** contatos e pedidos separados, perfil com favoritos e assistidos. Retorno do perfil acompanha o histórico. Próxima melhoria sugerida: uma seção de atividade recente, se os usuários confirmarem que querem esse compartilhamento.
- **Diretores:** linguagem visual de retrato editorial, sem perder as cores do Cineclub. A biografia curta favorece a leitura; texto completo exige uma ação explícita. A biografia em inglês é identificada quando não existe no idioma escolhido. As imagens usam o TMDB e há alternativa quando não existem.
- **Configurações:** os controles atuais funcionam, mas a tela mistura instalação, notificações, aparência e conta. Recomenda-se organizar em quatro grupos claramente identificados antes de adicionar novas opções. Tradução completa continua pendente; não apresentar a tradução parcial como concluída.

## Acessibilidade e celular

Preservados foco visível, texto ajustável, nomes acessíveis dos ícones e fechamento de modais por teclado. Novos layouts usam colunas flexíveis, quebra para celular, imagens com proporção estável e respeito a movimento reduzido. Tema claro e texto em 200% foram acionados na interface; não houve transbordamento horizontal na largura desktop verificada. A interface deve também ser validada em aparelhos reais com teclado aberto, tamanho de fonte do sistema ampliado e redes lentas. O teste do histórico no navegador é equivalente ao evento utilizado pelo botão Android, mas não substitui a validação no PWA instalado.

## Matriz de verificação

| Área | Cobertura |
|---|---|
| Cadastro/login/sessão/logout | Testes automatizados de sucesso e erro; duplicidade de e-mail e sessão |
| Amigos, pedidos, bloqueio | Aceite, remoção, bloqueio em duas direções, permissão para desbloquear |
| Conversas, grupos e exclusão | Mensagens privadas, participação, exclusão apenas para a conta, administração de grupo, novos membros e imagens |
| Listas e perfil | Público/privado, propriedade, foto de grupo, banner e exclusão |
| Votações e encontros | Substituição de voto e confirmação de presença |
| Catálogo e streamings | Paginação, filtros, duplicatas, erros externos, região, links HTTPS, cache e isolamento das chaves |
| Diretores | Filtro por departamento, biografia alternativa, filme de direção, deduplicação, ordenação, cache e erros |
| Histórico | Retorno entre telas e filmes, preservação da busca, ausência de passos extras quando os detalhes chegam, fallback na raiz |
| PWA e notificações | Manifesto, ícones, cache/offline, exclusão de APIs privadas do cache, validação dos endpoints de push |
| Interface interativa | Navegação pública, abrir filme, Back, configurações, tema e fonte ampliada. A prévia não possui as chaves do catálogo; fotos e dados reais precisam ser conferidos na versão publicada. |

Os testes automatizados exercitam os fluxos, mas não significam que cada combinação de botões foi testada manualmente em todos os aparelhos. Notificação em aparelho físico, instalação e o botão Android são limites explícitos desta verificação.

## Melhorias futuras com maior impacto

1. Substituir a atualização periódica por mensagens em tempo real e sincronização incremental. O polling foi reduzido nesta revisão, mas continua sendo uma fonte de custo e tráfego.
2. Separar fotos e banners dos registros sincronizados, usando armazenamento de imagens e URLs; avaliar antes o volume real e as permissões.
3. Medir LCP, INP e CLS em aparelhos Android de entrada e rede móvel, antes de afirmar ganhos em milissegundos.
4. Paginar mensagens e listas extensas e virtualizar somente quando houver evidência de lentidão por volume.
5. Completar traduções e organizar as configurações por tarefa.
6. Fazer testes com 3–5 pessoas: achar um filme, salvá-lo, chamar um amigo, criar votação e retornar à tela anterior. Registrar tempo, erros e dúvidas, com consentimento.
