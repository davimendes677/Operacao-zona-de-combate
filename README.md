# OPERAÇÃO: ZONA DE COMBATE

FPS tático 3D para navegador e Android, desenvolvido com HTML5, CSS3, JavaScript e Three.js.

## Como executar
Ative GitHub Pages nas configurações do repositório, usando a branch `main` e a pasta `/ (root)`. Também pode executar localmente com um servidor estático, por exemplo: `python -m http.server 8000`. Não abra o HTML via `file://`, pois o jogo usa módulos ES.

## Controles
- **WASD / setas:** movimentar
- **Mouse:** olhar ao redor
- **Clique esquerdo:** disparar
- **Espaço:** pular
- **Botões na tela:** mirar, recarregar e disparar
- **ESC / Sair:** pausar

## Marco atual
Primeira versão jogável: menu tático, arena militar 3D, câmera FPS, rifle em primeira pessoa, HUD de vida e munição, oito inimigos locais com IA básica, dano, condição de vitória/derrota e controles touch iniciais.

## Próximas etapas
1. Melhorar movimentação, colisões, cobertura e animações dos soldados.
2. Adicionar efeitos visuais, áudio, arsenal e seleção de mapas.
3. Criar campanha, modos adicionais e progressão persistente.
4. Desenvolver backend autoritativo para multiplayer online real.

**Nota:** o multiplayer online ainda não está implementado. Inimigos controlados por IA são bots locais, não jogadores online.