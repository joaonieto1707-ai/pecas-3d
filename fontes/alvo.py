# Imagem-alvo do holograma: muitos cantos e contrastes, sem repetição, para o rastreio da câmera.
import random
from PIL import Image, ImageDraw, ImageFont
random.seed(17)
W, H = 1200, 800
im = Image.new("RGB", (W, H), "#ffffff"); d = ImageDraw.Draw(im)
cores = ["#1f3a8a", "#f59e0b", "#111827", "#64748b", "#c2410c", "#0f766e", "#93c5fd"]
for _ in range(260):
    c = random.choice(cores); x, y = random.randint(-40, W), random.randint(-40, H); s = random.randint(14, 90)
    k = random.random()
    if k < .35: d.rectangle([x, y, x + s, y + random.randint(10, 70)], fill=c)
    elif k < .6: d.ellipse([x, y, x + s, y + s], outline=c, width=random.randint(4, 12))
    elif k < .85: d.polygon([(x, y), (x + s, y + random.randint(-30, 30)), (x + random.randint(0, s), y + s)], fill=c)
    else: d.line([x, y, x + random.randint(-120, 120), y + random.randint(-120, 120)], fill=c, width=random.randint(3, 9))
# faixa central com o nome
d.rectangle([150, 300, 1050, 500], fill="#ffffff", outline="#111827", width=8)
f1 = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf", 96)
f2 = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-SemiBold.otf", 34)
d.text((600, 375), "DISJUNTOR", font=f1, fill="#1f3a8a", anchor="mm")
d.text((600, 455), "aponte a câmera para esta figura", font=f2, fill="#111827", anchor="mm")
d.rectangle([0, 0, W - 1, H - 1], outline="#111827", width=14)
im.save("site/disjuntor/alvo.png")
print("ok")
