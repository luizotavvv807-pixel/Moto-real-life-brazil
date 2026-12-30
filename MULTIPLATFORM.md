# Plano multiplataforma — Moto Vida Real Brasil

## Estado atual
O jogo é uma aplicação web em JavaScript/Three.js. Esta etapa adiciona a base de instalação como PWA: manifesto, ícone, registro do Service Worker e cache local de arquivos do próprio jogo. Em navegadores compatíveis, isso permite instalar/adicionar à tela inicial em Android, iOS/iPadOS e desktops sem manter projetos de gameplay separados.

## Matriz de plataformas e limites

| Plataforma | Caminho técnico | Estado |
|---|---|---|
| Android (Samsung e outros) | PWA no Chrome/Edge; APK nativo com Capacitor como etapa seguinte | PWA preparado; APK existente ainda precisa de teste de instalação |
| iPhone/iPad | Safari → Adicionar à Tela de Início; empacotamento iOS com Capacitor/Xcode para App Store | PWA preparado; app nativo não gerado |
| Windows/macOS/Linux | Navegador/PWA; pacote desktop com Tauri ou Electron como etapa seguinte | PWA preparado; instalador desktop não gerado |
| PlayStation/Xbox/Nintendo | Port nativo usando SDK oficial, hardware de desenvolvimento, controles de plataforma e aprovação do fabricante | Não implementado; não há build genérico de console |

## Importante
- Um APK Android não instala em iPhone, PC ou console. Cada ecossistema exige um pacote e processo de distribuição próprios.
- A versão PWA depende de navegador com WebGL/WebGL2 e recursos compatíveis. Desempenho varia com GPU, memória, drivers e sistema.
- O cache offline cobre o shell e recursos same-origin requisitados pelo jogo. APIs, login remoto, multiplayer e servidor continuam dependendo de rede; o modo offline real precisa de testes específicos.
- Service Workers exigem HTTPS (exceto localhost).
- Compatibilidade com consoles não pode ser garantida por uma alteração web: exige acesso aos programas/SDKs de cada fabricante e validação técnica e comercial.
- Esta alteração não afirma que o jogo já está publicado nas lojas, convertido em app nativo para iOS/desktop ou certificado para consoles.

## Próximas etapas técnicas
1. Validar PWA, controles touch, WebGL e cache offline em Android Chrome, iOS Safari e navegadores desktop.
2. Corrigir os erros encontrados e automatizar testes de inicialização/responsividade.
3. Empacotar Android/iOS com Capacitor e manter builds separados por arquitetura e assinatura.
4. Criar instaladores desktop e validar controle por teclado/gamepad.
5. Avaliar port para cada console somente quando houver SDK oficial e hardware de teste.
