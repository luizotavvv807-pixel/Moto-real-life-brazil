# MOTO REAL LIFE — BRAZIL | Build leve com contas e casa inicial

## Atualização desta build
- Casa Inicial gratuita para todo jogador novo: casa pequena com quarto, sala e vaga para uma moto.
- Mantém Mansão das Colinas (R$ 650.000) e Mansão Imperial (R$ 5.000.000).
- Tela de cadastro e login por e-mail e senha.
- Senhas armazenadas no servidor usando scrypt + salt; não são gravadas em texto puro.
- Sessões assinadas com HMAC e validade de 7 dias; token fica em sessionStorage no navegador.
- Endpoints `/api/register`, `/api/login`, `/api/me` e `/api/admin/claim`.
- Conexão WebSocket exige sessão válida; clientes sem login não entram no multiplayer.
- Papel de administrador é verificado pelo servidor, nunca pelo cliente.
- O e-mail de administrador solicitado pode ser configurado no servidor por variável de ambiente `ADMIN_EMAIL=luizotavvv807@gmail.com`.

## Ativar o administrador com segurança
Não basta digitar o e-mail para receber privilégios. Configure no painel privado da hospedagem:
- `ADMIN_EMAIL` = `luizotavvv807@gmail.com`
- `ADMIN_SETUP_CODE` = um código aleatório longo que só o responsável do servidor conhece
- `SESSION_SECRET` = outra chave aleatória longa, diferente do código de admin

Crie uma conta usando esse e-mail e informe o `ADMIN_SETUP_CODE` no campo de ativação admin. Se a conta já existir, entre nela e informe o código no mesmo campo para ativar o papel admin. Nunca publique esses valores no código do jogo, prints, chat ou repositório.

**Limitação de verificação:** este protótipo não envia e-mail de confirmação. A promoção exige o código privado do servidor além do e-mail exato. Para um serviço público real, adicione confirmação de e-mail, recuperação de senha, banco de dados gerenciado e proteção adicional contra abuso.

## Hospedar no Render
1. Importe este repositório no Render como um Blueprint. O arquivo `render.yaml` na raiz define o serviço web gratuito, `npm install`, `npm start` e o health check `/api/health`.
2. No painel do serviço, informe um `ADMIN_SETUP_CODE` longo e privado. O Render gera `SESSION_SECRET`; não publique nenhum desses valores.
3. Aguarde o deploy e abra a URL HTTPS `*.onrender.com`. O login, a API e o WebSocket usam automaticamente a mesma origem; não é necessário preencher URL local.
4. O plano gratuito pode suspender o serviço quando fica sem uso. O sistema de contas grava em `server/data/users.json`, mas o disco gratuito é efêmero: contas podem se perder em reinícios e deploys. Para persistência, será necessário migrar para banco de dados ou configurar armazenamento persistente compatível com o plano.

O armazenamento atual usa `server/data/users.json`. Em hospedagens com disco efêmero, as contas podem ser perdidas ao reiniciar/reimplantar. Configure disco persistente ou migre para PostgreSQL/SQLite persistente antes de uso público.

## Casa inicial e progresso
A Casa Inicial custa R$ 0 e já aparece como propriedade do jogador. O progresso do jogador é salvo localmente e sincronizado com a conta autenticada pela API `/api/save`. A cópia no servidor usa o mesmo arquivo JSON das contas; em hospedagens com disco efêmero, configure armazenamento persistente para não perder o progresso.

## Limitações
Esta é uma build de desenvolvimento leve, não um jogo comercial completo. Os modelos são low-poly/procedurais, o mapa é demonstrativo, e o multiplayer ainda sincroniza somente posições. O papel admin existe no backend, mas ainda não há painel administrativo com ferramentas de moderação. O APK não foi compilado neste ambiente.


## Personagens e animações (atualização)
- Piloto 3D low-poly na moto: capacete com viseira, jaqueta, calça, luvas e botas.
- Inclinação do tronco e da cabeça nas curvas, com pequenos movimentos articulados dos membros.
- Personalização de quatro cores de jaqueta e quatro cores de capacete, salva localmente.
- Pedestres low-poly no bairro com ciclo de caminhada e movimento contínuo; quantidade reduzida em celulares.
- Motorista visível nos carros.
- Jogadores online também recebem o modelo de piloto na moto.

Os modelos são procedurais e leves, não são modelos humanos realistas ou animações mocap. Esta atualização é uma melhoria visual jogável, não um sistema completo de sair da moto, andar livremente, entrar em prédios ou criar personagens com editor de rosto/corpo.


## Atualização de personagens jogáveis e interação
- Alternância entre pilotar e caminhar: botão DESCER/SUBIR ou tecla E.
- Personagem humano low-poly separado da moto, com cabeça/rosto, cabelo, jaqueta, calça, mãos e calçados.
- Movimentos a pé: caminhar, correr (SHIFT), pular (ESPAÇO) e agachar (C); controles direcionais na tela também movimentam o personagem.
- Animação procedural de braços e pernas conforme o movimento, com transição de subir/descer.
- Interação social simples: F ou botão INTERAGIR cumprimenta um pedestre próximo; moradores param e olham para o jogador por alguns instantes.
- Personalização adicional de tom de pele e cabelo, além de jaqueta e capacete.
- Multiplayer transmite o modo a pé/moto e representa o outro jogador com avatar ou motocicleta conforme o estado recebido.

Limitações que continuam: os modelos são low-poly feitos por geometria procedural (não são humanos realistas nem modelos comprados); não há interiores exploráveis, sistema completo de missões de NPC com diálogo, combate, animações mocap, ragdoll/queda física, lojas de roupas, editor detalhado de rosto/corpo, sincronização persistente de inventário/progresso ou servidor público já hospedado. O multiplayer é um protótipo de posição/modo e não foi submetido a teste de carga.


## Atualização de consolidação técnica (29/12/2026)
- O servidor Node agora também entrega os arquivos estáticos do jogo (`/` e `/index.html`), além da API.
- Tipos MIME, limite de métodos HTTP, proteção contra traversal de caminhos e `X-Content-Type-Options` na entrega de arquivos.
- Em produção, o servidor encerra a inicialização se `SESSION_SECRET` não estiver configurada.
- WebSocket com limite de payload, validação de coordenadas finitas/limites, controle básico de frequência e rejeição de saltos grandes de posição.
- O estado inicial dos jogadores existentes é enviado ao recém-conectado; estados remotos são interpolados no cliente.
- Cliente limita envio de movimento a aproximadamente 10 atualizações por segundo.
- Rodas da moto giram durante a pilotagem; animação a pé recebeu pose de agachamento, balanço corporal e movimento ocioso mais suave.
- Qualidade gráfica e modo de câmera são lembrados localmente.

## O que ainda não está concluído / não foi testado
- Multiplayer ainda não é física autoritativa e não tem banco de dados de progresso, salas, chat, matchmaking ou anti-cheat completo.
- Contas ainda usam arquivo JSON local do servidor e precisam de disco persistente ou banco de dados gerenciado para produção.
- A biblioteca Three.js continua sendo carregada por CDN; não é um pacote offline.
- Não existem modelos humanos realistas, captura de movimento, editor completo de rosto/corpo, interiores exploráveis ou campanha completa.
- Não há sistema de pagamento, loja online real, confirmação/recuperação de e-mail nem painel administrativo completo.
- O jogo precisa de teste visual real em navegador e em aparelhos Android; este pacote não foi compilado como APK.

## Modelos 3D procedurais (atualização)
As motocicletas agora recebem um conjunto de malhas 3D adicionais geradas em Three.js: quadro tubular, bloco do motor, tampa lateral, escape com curva, ponteira, bengalas, braço oscilante, discos e cubos de freio, banco, rabeta, farol, piscas, guidão e retrovisores. As peças são geometria 3D real criada no cliente (não imagens planas nem arquivos GLB externos). O conjunto usa poucos polígonos e materiais compartilhados para manter o desempenho em celulares modestos. A aparência ainda é low-poly/procedural; não equivale a uma moto escaneada ou a um modelo CAD de fabricante.

## Expansão de conteúdo 3D (29/12/2026)
- Catálogo corrigido para 18 motocicletas e 5 carros. Cada moto usa um arquivo GLB diferente; o catálogo remove entradas sem modelo exclusivo e não reaproveita o mesmo arquivo 3D em duas motos.
- Cenário recebeu posto com bombas, oficina com pneus e portão, mercado com fachada envidraçada, abrigos de ônibus, bancos, lixeiras, placas e mobiliário de praça.
- Casa Inicial ganhou um interior explorável com sala, cozinha, quarto, sofá, mesa, televisão, bancada e iluminação. A pé, aproxime-se da porta lateral da casa e pressione F para entrar; pressione F novamente para sair.
- Som de motor sintetizado por Web Audio, ativado após iniciar a partida, com variação conforme aceleração e velocidade.
- Os novos elementos são procedurais e low-poly para reduzir downloads e preservar desempenho em celulares modestos. Ainda não são assets PBR de estúdio nem interiores de todas as casas.

## Three.js local (sem CDN)

O navegador agora importa o Three.js de `client/vendor/three.module.js`, em vez de buscar a biblioteca por CDN. Para preparar a cópia local, execute `npm install` na pasta do projeto. O `postinstall` usa a versão fixa `three@0.160.0` e copia o módulo para `client/vendor/`. O comando de build do Render (`npm install`) faz a mesma preparação automaticamente. Sem executar `npm install` primeiro, a cópia local ainda não estará presente no ZIP-fonte.


## Expansão de litoral e bairros (29/12/2026)

- Nova área costeira no lado oeste do mapa, com mar, faixa de areia, espuma e calçadão.
- Coqueiros, quiosques e guarda-sóis distribuídos ao longo da praia.
- Avenida de acesso à orla.
- Novos bairros residenciais com casas de telhado inclinado, varandas e portas.
- Novas lojas e edifícios comerciais/de apartamentos.
- Novas mansões e casas posicionadas no litoral e em bairros externos.
- Catálogo de propriedades ampliado com casas de praia, casas modernas, sobrado e mansões.

Os elementos desta expansão são construídos proceduralmente com geometria low-poly do Three.js para manter o custo gráfico reduzido em celulares modestos. O mapa não é uma reprodução nem uma comparação em escala com o PG2.


## Expansão de jogabilidade e mundo (29/12/2026)
- Terreno ampliado para 5.000 × 5.000 unidades, com vias perimetrais e limites de exploração ampliados.
- Comando de grau/empinada: segure o botão GRAU no celular ou pressione X no teclado enquanto estiver pilotando uma moto em movimento.
- Alternância visual entre dia, pôr do sol e noite.
- Clima alternável entre céu limpo e chuva, com partículas leves ajustadas para dispositivos móveis.
- Minimapa alternável pelo botão MAPA, com posição do piloto e marcador da entrega.
- Novos controles de clima e horário no HUD.

## Verificação automatizada
O workflow `.github/workflows/validate-game.yml` executa `npm ci`, verifica a sintaxe dos módulos JavaScript e confere a presença dos novos elementos do HUD em cada push e pull request.

**Limites que permanecem:** esta atualização não transforma o protótipo em um GTA completo. O mapa é expandido por terreno e estradas perimetrais, mas não tem densidade urbana uniforme em toda a área. O sistema de grau é uma inclinação visual básica, não uma simulação física avançada. Chuva e ciclo de horário são efeitos visuais; não há aquaplanagem, poças dinâmicas ou iluminação global noturna. O minimapa mostra vias e posição do jogador, sem navegação por rotas detalhadas. Multiplayer, persistência de conta/progresso e hospedagem pública continuam exigindo infraestrutura e testes próprios. A verificação automatizada de sintaxe não substitui teste de gameplay em navegador e Android.


## Catálogo de motocicletas sem modelos repetidos (29/12/2026)
- O catálogo foi reduzido de entradas que compartilhavam modelos para 18 motos com 18 arquivos GLB exclusivos.
- Cada motocicleta possui seu próprio arquivo 3D; modelos iguais não aparecem com nomes diferentes.
- As cinco entradas de carros também apontam para cinco arquivos GLB próprios.
- A moto inicial carrega o arquivo 3D correspondente ao veículo selecionado/salvo.
- O código remove automaticamente entradas de motos que não tenham asset ou que tentem reutilizar um arquivo já atribuído.
- O workflow de CI verifica nomes, arquivos existentes e unicidade dos modelos das motocicletas.

A quantidade do catálogo acompanha os modelos distintos realmente presentes em `client/models`; para ampliar sem repetições, é necessário adicionar novos arquivos GLB diferentes.


## Salvamento em nuvem e navegação (29/12/2026)
- API autenticada `GET /api/save` e `POST /api/save`; cada jogador só acessa o próprio progresso.
- O servidor valida os campos aceitos, limita o tamanho e grava o progresso associado à conta.
- O cliente carrega a cópia mais recente ao entrar e sincroniza alterações automaticamente, além do salvamento local.
- Posição do jogador, veículo atual, veículos comprados, imóveis, dinheiro, reputação, combustível, personalização, clima e horário ficam incluídos no progresso.
- O jogo salva a posição automaticamente durante a sessão e ao sair da página.
- HUD de GPS informa o tipo de atividade, distância aproximada e direção cardinal.
- Entregas e corridas agora podem levar a pontos diferentes do centro, incluindo praia, fazenda, bairro industrial e áreas externas.
- O workflow executa teste de integração de saúde do servidor, cadastro, autenticação, bloqueio de acesso sem sessão e gravação/leitura do progresso na nuvem.

**Limitação:** o salvamento em nuvem depende do servidor publicado e de armazenamento persistente. O teste automatizado não confirma estabilidade de hospedagem nem teste visual no navegador ou em Android.

## Distrito da comunidade e vielas (30/12/2026)
- Adicionado um bairro fictício denso em área própria do mapa, conectado ao anel viário.
- Malha de ruas estreitas e vielas contínuas dimensionadas para circulação de motocicletas.
- Casas de vários pavimentos com fachadas variadas, portas, janelas gradeadas, marquises, varandas, escadas externas, caixas d'água, antenas e anexos de cobertura.
- Postes, iluminação de vielas, fiação aérea e pequenos espaços comunitários.
- A área utiliza o sistema de perseguição policial já existente no jogo; a circulação por vielas faz parte da navegação fictícia do mapa.

**Estado real:** esta entrega acrescenta geometria procedural detalhada, mas ainda não substitui assets PBR de alta qualidade, materiais fotográficos, personagens realistas ou teste visual em Android. A conclusão visual e de jogabilidade exige validação no navegador e no aparelho.


## Atualização visual do distrito da comunidade (30/12/2026)
- Fachadas do bairro receberam texturas procedurais de reboco com variação de pintura, manchas e relevo sutil.
- Vielas receberam detalhes adicionais de fachada: venezianas, toldos, varais, antenas, condensadoras e caixas técnicas.
- Ruas ganharam sarjetas, tampas de drenagem, remendos de asfalto, placas comerciais e iluminação local para cenas noturnas.
- O minimapa mostra a malha de becos quando o jogador se aproxima; moradores circulam pelas ruas internas.
- O sistema de perseguição fictícia também pode ser acionado dentro da comunidade quando o jogador está em alta velocidade.
- A malha de ruas e becos continua dimensionada para circulação de motocicletas.

**Verificação desta atualização:** o workflow do GitHub Actions executa verificação de sintaxe JavaScript, elementos obrigatórios da HUD, catálogo de motos e teste automatizado da API de contas/salvamento. Isso não substitui teste visual jogando no navegador ou em um aparelho Android. O projeto continua em desenvolvimento e ainda não é um jogo completo equivalente a GTA V; os cenários e personagens continuam sendo construídos com geometria e materiais procedurais.
