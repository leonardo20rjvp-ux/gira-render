# gira-render

Renderiza os Reels da **Cultura de Terreiro** (@culturadeterreiro.br) no GitHub Actions, sem depender do PC.

## Como usar

**Na mão:** Actions → **Renderizar Reels** → Run workflow → escreve os códigos (ex.: `D04,D05`) → Run.
Quando terminar, os MP4 ficam em **Artifacts** no fim da página da execução (guardados por 14 dias).

**Automático:** todo push que muda `leva3/*.txt` renderiza os códigos que mudaram.

## O que roda

1. `leva3/words.py`: narração com edge-tts (voz pt-BR-AntonioNeural). Pula se o áudio já existe em `remotion/public`.
2. `leva3/prep.py`: monta as cenas (`remotion/props/<código>.json`) a partir de `leva3/scenes.json`.
3. `remotion render`: 1080x1920, 30 fps, H.264 a 1350 kbps.

As imagens novas (`remotion/public/img/<código>_N.jpg` e `credits.json`) continuam sendo baixadas e tratadas no PC, e entram aqui por push.
`ci/ajustar_caminhos.py` troca os caminhos do Windows pelos do Linux só dentro do Actions.
