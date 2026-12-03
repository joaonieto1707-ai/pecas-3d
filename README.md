# Peças em 3D

Material interativo das apostilas técnicas: peças em 3D que o aluno abre pelo QR Code.

- `disjuntor/index.html`: o disjuntor em 3D, com ver por dentro, animações de sobrecarga e curto-circuito e "Ver na mesa" (realidade aumentada).
- `disjuntor/holograma.html`: o disjuntor aparece flutuando em cima da figura impressa (`alvo.png`).
- `lib/`: bibliotecas usadas (model-viewer, three.js, MindAR), guardadas aqui para não depender de outros sites.
- `fontes/`: scripts que geram o modelo (`disjuntor.mjs`), a etiqueta frontal (`etiqueta.py`), a figura-alvo (`alvo.py`) e o arquivo de rastreio (`compilar.html`).

O disjuntor segue o padrão do WEG MDW-C16 (dados do catálogo WEG 50009824). É um modelo didático: medidas externas aproximadas e peças internas simplificadas.
