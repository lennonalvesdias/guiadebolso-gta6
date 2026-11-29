# Guia de Bolso · GTA VI

[![CI](https://github.com/lennonalvesdias/guiadebolso-gta6/actions/workflows/ci.yml/badge.svg)](https://github.com/lennonalvesdias/guiadebolso-gta6/actions/workflows/ci.yml) [![Deploy](https://github.com/lennonalvesdias/guiadebolso-gta6/actions/workflows/deploy.yml/badge.svg)](https://github.com/lennonalvesdias/guiadebolso-gta6/actions/workflows/deploy.yml)

**Acesse:** https://lennonalvesdias.github.io/guiadebolso-gta6/

Guia interativo de bolso para Grand Theft Auto VI, feito para usar no celular enquanto joga.

## O que tem

- **Onde estou:** na primeira abertura você informa o capítulo, a última missão concluída e o % do jogo. O guia marca o que veio antes e mostra a próxima missão.
- **Missões:** catálogo local por capítulo, dicas e progresso; links para guias externos e seis walkthroughs individuais. A classificação e a ordem do catálogo legado ainda precisam de revisão. Modo sem spoiler.
- **Mapa de Leonida:** links para GTABase, GTA6 Atlas, GGFLEX e MapGenie, busca de coordenadas X/Y publicadas e esquema regional original (sem posições artificiais).
- **Carros:** veículos especiais (standout) com local, valor de venda e de registro, acesso e o carro real que inspirou cada um. Marque os que você tem.
- **Relógios:** locais conhecidos, progresso rumo aos cheats de 10 e 20 relógios e o relógio real que inspirou cada um.

## Como usar

A distribuição usa HTML com assets locais para o Atlas ampliado. Catálogo e domínio são módulos em src/; após editar, rode `node scripts/sync.cjs` para atualizar index.html. Abra `index.html` no navegador ou publique com GitHub Pages.

O progresso fica salvo no `localStorage` do navegador. Quando a página roda como artifact no Claude, o progresso também é gravado no próprio artifact.

## CI/CD

- **CI** (`.github/workflows/ci.yml`): em todo push fora da `main` e em PRs, abre o `index.html` no Chromium (viewport de celular), falha em erro de JS, aba que não abre ou rolagem horizontal. Rode localmente com `node tests/smoke.cjs` (requer `playwright`).
- **Deploy** (`.github/workflows/deploy.yml`): em push na `main` (ou manual em *Actions → Deploy → Run workflow*), roda o CI, publica no GitHub Pages e repete o smoke test contra a URL publicada. O link aparece no resumo da execução e no ambiente `github-pages` do repositório.
- **Configuração única:** em *Settings → Pages*, defina *Source* como **GitHub Actions**.

## Fontes

A aba Fontes registra procedência, limitações e data da consulta (28/11/2026). Os links abrem os mapas reais hospedados pelos respectivos provedores; a aplicação não copia seus tiles nem depende de endpoints privados. A amostra local de 16 coordenadas vem das camadas públicas de [veículos](https://gta6atlas.top/locations/standout-vehicles), [oficinas](https://gta6atlas.top/locations/mod-shops) e [propriedades](https://gta6atlas.top/locations/safehouses) do GTA6 Atlas, snapshot de 21/11/2026. Coordenadas do jogo não são latitude/longitude e não foram calibradas no SVG. A disponibilidade de veículos e serviços por capítulo não foi validada.


Dados reunidos de guias da comunidade publicados após o lançamento (19/11/2026): GTABase, Game8, Leonida Players, Man of Many, GTA Bites, G2A, Metaforge, PowerPyx, allthings.how, gta6bugs e outros. O jogo é novo e alguns pontos ainda divergem entre guias.

O mapa é um desenho original. A arte do pôster oficial da Rockstar não está incluída.

GTA VI e Leonida são marcas da Rockstar Games. Projeto de fã, sem afiliação.

## Evolução da base de dados

- Preservar IDs existentes de missões, carros e relógios e a chave `gta6guia` no localStorage.
- Adicionar registros com URL específica, data da fonte, coordenadas e sistema de referência; capítulo mínimo apenas quando comprovado. Não misturar X/Y de provedores sem calibração.
- Distinguir localização documentada, confirmação em gameplay e aproximação regional. Dados antigos permanecem como legado, não como pontos confirmados.
- Próxima etapa: avaliar licença/API de cada provedor antes de ingestão em escala; deduplicar spawns, comparar divergências e revisar condições de acesso e missões perdíveis. Não há sincronização automática nesta versão.
- Validação desta revisão: sintaxe JS e smoke test de inicialização com DOM simulado; ainda é necessário testar no navegador real, incluindo Safari móvel e o carregamento dos mapas externos.

## Companion v1

- Início: progresso, opcionais não marcadas, favoritos, visitas e saldos manuais.
- Mapa: diagrama X/Y proporcional, filtros, favoritos e visitas; não é cartografia real.
- Explorar: heurística de até cinco pontos por distância euclidiana; não representa ruas, ETA ou disponibilidade.
- Estado novo em `gta6guia.companion`, preservando chaves anteriores. Sem backend ou integração ao save.
- Catálogo versionado em `src/catalog.js`, domínio puro em `src/core.js`; `node --test tests/core.test.cjs` e `node scripts/sync.cjs --check`. Amostra limitada até esclarecer licença/API.

## Atlas de Leonida — base aberta

Snapshot de 6.806 registros normalizados (5.838 locations + 1.021 places; 2 aliases e 51 duplicatas descartados, zero inválidos). Fonte: [Open GTA 6 Map (fbritoferreira e colaboradores)](https://github.com/fbritoferreira/gta6/tree/a1eda8d82b21e452be02196f0f26a7b120d72d6d), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Alterações: seleção de campos, normalização, deduplicação conservadora e namespace de IDs. Sem screenshots, tiles copiados ou descrições narrativas. O mapa é incorporado sob demanda, hospedado pela fonte. X/Y do provedor em escala 1024, Y para baixo; não mesclar com coordenadas antigas. Disponibilidade por missão não auditada; opt-in explícito por sessão em modo sem spoiler.

Atualização revisável: `node scripts/import-open-map.cjs <SHA upstream>`; validar `node --test tests/*.test.cjs` e revisar diffs antes do merge. O snapshot funciona localmente sem rede (abra index.html junto das pastas src/ e data/); o iframe exige internet. O preview e o deploy incluem esses assets. Não sincroniza progresso com o site externo.

## Progression, Vehicle Intelligence e Economy v1

Regras auditadas em 28/11/2026 com PowerPyx: quatro desbloqueios, quatro janelas perdíveis; confirmação manual para registro padrão/avançado e convites temporários. Capítulos futuros ocultos no painel de progressão. Cinco variantes de veículos auditadas individualmente no GTABase com preços, métricas e lacunas explícitas. Valores antigos não são tratados como verificados. Comparador, ranking por critério, lista de desejos, busca no Atlas e simulação financeira sem consumir a reserva. Estado em `gta6guia.intel`, sem alterar chaves existentes. Notas de velocidade não são km/h; armazenamento não equivale necessariamente a bolsas. O catálogo de missões ainda é parcial, e disponibilidade de spawn não é conhecida. `node --test tests/*.test.cjs`. Corrigido handler global de botões e preservação das opcionais ao recalibrar progresso.

## Leonida v2 — React, TypeScript, mapa nativo e PWA

A nova entrada de produção é `app/index.html`, compilada com Vite para `dist/`. `index.html` na raiz permanece como fonte do guia legado e é publicado também em `legacy.html`, compartilhando a mesma chave `gta6guia` no mesmo origin. O gerador `scripts/prepare-v2.cjs` extrai os identificadores originais de campanha, veículos e relógios e valida o snapshot do Atlas antes do build. Não mantém um segundo catálogo manual.

- `npm install --no-package-lock`, `npm run dev` (desenvolvimento), `npm run typecheck`, `npm test`, `npm run build`, `npm run preview`.
- `node tests/v2-smoke.cjs` após build e instalação do Chromium. A suíte cobre migração local, proteção de spoilers, mapa Leaflet, filtros, favoritos, roteiro, economia, backup, viewport móvel e cache offline. A requisição de tiles é interceptada com fixture no teste, não prova disponibilidade do host.
- Preview por PR: artifact `leonida-v2-preview` (dist completo) e `leonida-v2-screenshots`; sirva a pasta por HTTP para validar PWA. Produção só após merge e CI verde. Não há URL de preview dedicada nesta fase.
- O mapa usa CRS.Simple, coordenadas `[-y,x]` e tiles day/night documentados pelo [Open GTA 6 Map](https://github.com/fbritoferreira/gta6), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Dados adaptados e deduplicados, sem incorporar arte/screenshots da Rockstar. Tiles remotos não são versionados junto do snapshot, nem pré-cacheados; o catálogo, app e marcadores funcionam offline após instalação bem-sucedida do service worker. O provedor pode mudar ou ficar indisponível. Rotas são distâncias em linha reta; disponibilidade por missão desconhecida.
- Instalação no iPhone: Safari → Compartilhar → Adicionar à Tela de Início. Cache local com versão derivada do build; não há servidor nem sincronização entre dispositivos. Backup JSON com confirmação antes de restaurar. Origem do progresso preservada; se o iOS separar armazenamento do Safari e PWA instalada, use exportação/importação.
- Redesign local-first, navegação inferior, telas de missão, regras, comparador, inventário, economia, fontes e modos de exploração. A versão anterior preserva detalhes não migrados. O comparador ainda usa cinco variantes auditadas e o motor de progressão oito regras; expansões de dados, sincronização automática e IA seguem pendentes.

## Leonida 2.1

29 fichas automotivas (modelos e variantes), 14 desbloqueios e 4 janelas perdíveis. Ranking ponderado exige todos os campos escolhidos; preço de história não equivale a registro. Quatro decisões/checklists documentados, com revelação explícita. Game Mode persiste sessão, região manual, origem, objetivos e visitas; Screen Wake Lock é opcional e depende do navegador. Não há GPS do mundo real nem leitura de save. Atlas não auditado exige consentimento. Vite atualizado e `npm audit --audit-level=high`, WebKit e Chromium no CI; WebKit não substitui teste em iPhone físico. O lockfile foi gerado no runner, versionado e o CI exige npm ci. Preview continua artefato até configurar hospedagem separada.

## Knowledge Automation

Workflow `knowledge.yml` executa segundas e quintas às 09:17 UTC ou manualmente, consulta revisão SHA do Open GTA 6 Map, compara por ID estável, gera relatório e patch, bloqueia remoções, deslocamentos relevantes, taxonomia divergente e linhas inválidas. Mudanças sem bloqueio geram PR draft; nenhuma publicação automática. O token padrão pode não ter permissão de criar PR e eventos originados por ele não disparam CI: habilite criação de PR por Actions e configure secret `KNOWLEDGE_PR_TOKEN` (token dedicado de acesso mínimo) para disparar CI, ou aplique/revise o patch manualmente. GTABase e PowerPyx seguem revisão manual; não há scraping automatizado desses sites. `node scripts/knowledge-review.cjs [SHA] [--apply]` executa localmente. Nunca remova o progresso do usuário ao importar uma base.

## Smart Recommendation Engine

Motor local-first puro em `src/recommend.js`: prioriza conteúdo perdível, próxima missão, veículos com ranking por objetivo e requisitos de entrada/registro/orçamento, e pontos não visitados na região informada. Não usa dinheiro da reserva, não estima métricas desconhecidas nem garante spawn. Tela `#recomendacoes` recebe contexto de Game Mode, exige autorização para catálogos futuros, apresenta justificativas e links, e não modifica progresso. Preferências/favoritos e garagem registrada entram como filtros. Sem IA ou backend.

## 2.3 — Game Mode e Atlas v3

Sessões persistentes com meta de duração (não ETA), timer ativo, pausa, retomada, skip sem marcar visita, replanejamento e histórico dos últimos 30 encerramentos. Completionist usa categorias de atividades e colecionáveis como aproximação, não certifica 100% do jogo; Trophy Hunter fica pendente de catálogo auditado. Atlas oferece modo tela cheia via CSS, ícones por grupo, posição manual em coordenadas do jogo e transferência para Game Mode, roteiros salvos/importados/exportados via JSON sem dados financeiros nem progresso. Até 20 roteiros locais. Tiles permanecem remotos; não há download de cartografia. Posição manual exige região escolhida pelo jogador.

## Garagem e visual de itens
A garagem separa registros WAiNK, veículos pessoais, temporários, vendidos e marcações antigas não confirmadas. Catálogo de 14 garagens base documentadas por PowerPyx e 3 extras com capacidade não confirmada; preços divergentes entre fontes exibidos como referências, não saldo debitado. Vagas adicionais calculadas por propriedades confirmadas e regras de campanha, com limite manual observado no jogo. Fotos pessoais comprimidas no IndexedDB, não incluídas no backup JSON. Links de capturas do Open GTA 6 Map são referências externas, não cópias licenciadas (a licença exclui screenshots do jogo); não há preview automático de todos os itens. Catálogo legado de 30 entradas de relógios não equivale ao total de modelos do jogo.

### Garagem inteligente e visual
Comparação de um alvo com todos ou um dos carros registrados, usando somente as 29 fichas com métricas documentadas. Custos de registro e venda (valor de veículo roubado, não revenda garantida) são exibidos quando conhecidos; não usa preços do catálogo legado como confirmados. Sugestão de substituição depende de métricas completas do perfil e vaga conhecida. Preview externo sob demanda, atribuição, fallback e fotos pessoais em IndexedDB (JPEG data URL; compatibilidade de leitura com Blob antigo). Imagens externas não são re-hospedadas, não fazem parte do backup/cache, e não foram inspecionadas individualmente dentro do jogo.

A Campanha usa títulos PT-BR documentados pela comunidade e descrições em português para tarefas sem título localizado confirmado. A busca aceita também o nome em inglês. Os identificadores internos continuam vinculados ao catálogo original e ao progresso salvo. [Gameta](https://gameta.gg/pt-br/gta6/missions/) · [GTA6 Solutions](https://gta6solutions.com/pt-br/wiki/guia-missoes/) · [Wikily](https://wikily.gg/pt-br/gta-6/story/missions)

O Atlas usa rótulos PT-BR para os filtros e os descritores genéricos de pontos. A busca reconhece também os termos originais. Nomes próprios, títulos individuais sem equivalência confirmada e os dados do snapshot preservam a grafia da fonte. [GTABase em português](https://www.gtabase.com/pt/gta-6/mapa/) · [Antihype](https://antihype.com.br/jogos/gta-6/mapa-interativo/)
