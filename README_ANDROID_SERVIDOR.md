# Android e servidor — MOTO REAL LIFE BRAZIL

O diretório `android/` contém o invólucro WebView do jogo. Hospede `client/` em HTTPS e configure `GAME_URL` em `MainActivity.java` antes de compilar no Android Studio.

O servidor Node.js hospeda as rotas de autenticação e o WebSocket. Configure `ADMIN_EMAIL`, `ADMIN_SETUP_CODE` e `SESSION_SECRET` como variáveis privadas no painel da hospedagem. Para este projeto, o administrador solicitado é `luizotavvv807@gmail.com`, mas a promoção exige também o código secreto de ativação. Não compartilhe esse código.

Execute `npm install` e `npm start`. A hospedagem deve suportar WebSocket e armazenamento persistente para `server/data/users.json`. Sem armazenamento persistente, as contas registradas podem ser perdidas em reinicializações/redeploys.

A autenticação desta versão usa senha com scrypt e token HMAC de 7 dias. Ainda não envia e-mail de verificação ou recuperação de senha; antes de abrir ao público, integrar serviço de e-mail, banco de dados gerenciado e controles de segurança adicionais.

O APK não foi compilado aqui. O pacote contém código-fonte para compilação.

## Personagem a pé e animações
Na atualização mais recente, o personagem pode descer da moto e caminhar pelo mapa. No computador: WASD/setas para andar, SHIFT para correr, ESPAÇO para pular, C para agachar, E para subir/descer e F para interagir com um pedestre próximo. No celular: direcional esquerdo/direito e botões FRENTE/TRÁS, DESCER/SUBIR, PULAR, CORRER, AGACHAR e INTERAGIR.

O visual e as animações são procedurais/low-poly. O jogo carrega o Three.js localmente de `client/vendor/three.module.js`; `npm install` cria essa cópia antes da inicialização.

### Atualização de modelos 3D
As motos ganharam peças mecânicas tridimensionais adicionais construídas proceduralmente no Three.js (quadro, motor, escape, suspensão, freios, banco, farol, piscas e retrovisores). Não são texturas 2D; são meshes 3D leves. O visual permanece estilizado low-poly e não utiliza modelos oficiais licenciados.

### Conteúdo 3D adicional
A versão expandida inclui 54 motos e 5 carros no catálogo, novos modelos procedurais de posto/oficina/mercado/mobiliário urbano, interior explorável da Casa Inicial e som de motor sintetizado. Para entrar na casa, desça da moto, aproxime-se da porta lateral e use F. Os modelos são low-poly gerados no Three.js, não arquivos de modelos profissionais externos.

### Three.js sem CDN
A aplicação usa agora `./vendor/three.module.js`. Antes de iniciar o servidor local ou publicar, execute `npm install`; o script `postinstall` copia a versão fixada do pacote Three.js para `client/vendor/`. No Render, o `buildCommand: npm install` já executa essa etapa.
