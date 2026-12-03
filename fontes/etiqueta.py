# Etiqueta da frente do disjuntor (17 x 44 mm, 20 px/mm), no padrão de marcação do catálogo WEG MDW:
# "MDW / C16 / ~230/400 V / 3000". Texto simples, sem logotipo.
from PIL import Image, ImageDraw, ImageFont
PX = 20
W, H = 17 * PX, 44 * PX
F = "/usr/share/fonts/opentype/inter/"
im = Image.new("RGB", (W, H), "#eceff2"); d = ImageDraw.Draw(im)
def y(mm):  # mm medidos de baixo para cima na frente do disjuntor
    return H - mm * PX
def txt(s, mm, size_mm, peso="Bold", cor="#1f2937"):
    f = ImageFont.truetype(F + f"Inter-{peso}.otf", int(size_mm * PX * 1.35))
    d.text((W / 2, y(mm)), s, font=f, fill=cor, anchor="mm")
# rasgo da alavanca (frente vai de 22,1 a 67,1 mm de altura; o rasgo de 38 a 51,5 mm)
slot_b, slot_t = 38 - 22.6, 51.5 - 22.6
d.rounded_rectangle([W / 2 - 4.6 * PX, y(slot_t), W / 2 + 4.6 * PX, y(slot_b)], radius=1.2 * PX, fill="#2b2f36")
txt("WEG", 41.2, 3.0, "Black", "#1f3a8a")
txt("MDW", 37.4, 2.1, "Bold")
txt("C16", 33.4, 3.4, "Black")
txt("I", slot_t + 1.4, 1.6, "Bold")
txt("O", slot_b - 1.5, 1.6, "Bold")
txt("~230/400 V", 6.6, 1.55, "SemiBold")
# capacidade de interrupção em A, dentro de um retângulo (marcação da norma)
d.rectangle([W / 2 - 3.6 * PX, y(4.4), W / 2 + 3.6 * PX, y(1.4)], outline="#1f2937", width=int(.28 * PX))
txt("3000", 2.9, 1.7, "Bold")
# moldura da janela do indicador de estado
d.rounded_rectangle([W / 2 - 3.4 * PX, y(12.9), W / 2 + 3.4 * PX, y(9.6)], radius=.5 * PX, outline="#6b7280", width=int(.2 * PX), fill="#3a3f47")
im.save("etiqueta.png")
print(im.size)
