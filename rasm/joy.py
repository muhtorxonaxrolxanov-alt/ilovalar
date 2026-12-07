# 2026-12-07: botda «joylashuvni qanday yuborish» o'rgatuvchi rasm (egasining ma'lumotisiz, chizilgan)
from PIL import Image, ImageDraw, ImageFont
W, H = 1080, 1400
im = Image.new('RGB', (W, H), '#EEF2F7'); d = ImageDraw.Draw(im)
def F(s, b=True):
    try: return ImageFont.truetype('arialbd.ttf' if b else 'arial.ttf', s)
    except Exception: return ImageFont.load_default()
RED = '#E53935'; BLUE = '#2F80ED'; DARK = '#1E2A36'; CARD = '#263445'
d.text((W // 2, 50), "Joylashuvni qanday yuborish", font=F(54), fill=DARK, anchor='mm')
cw, ch = 500, 580; pos = [(30, 110), (550, 110), (30, 730), (550, 730)]
cap = ["📎 ni bosing", "«Joylashuv» ni tanlang", "◎ ni bosing (men shu yerda)", "«Tanlangan joylashuvni yuborish»"]
cap = ["Qisqich belgisini bosing", "«Joylashuv» ni bosing", "Nishonni bosing → «Yoqish»", "«Yuborish» ni bosing"]
def ring(x0, y0, x1, y1): d.ellipse([x0, y0, x1, y1], outline=RED, width=9)
def num(x, y, n):
    d.ellipse([x, y, x + 76, y + 76], fill=RED); d.text((x + 38, y + 38), str(n), font=F(46), fill='white', anchor='mm')
for i, (x, y) in enumerate(pos):
    d.rounded_rectangle([x, y, x + cw, y + ch], 36, fill=DARK)
    sx, sy = x + 20, y + 20; ex, ey = x + cw - 20, y + ch - 110
    d.rounded_rectangle([sx, sy, ex, ey], 26, fill='#17212B')
    if i == 0:  # chat va pastki qator
        for k, (bx, bw) in enumerate([(sx + 30, 300), (ex - 320, 290), (sx + 30, 260)]):
            by = sy + 40 + k * 95; d.rounded_rectangle([bx, by, bx + bw, by + 70], 22, fill=CARD if k != 1 else '#5B5FE0')
        by = ey - 90; d.rounded_rectangle([sx + 14, by, ex - 14, by + 74], 37, fill='#22303F')
        d.text((sx + 70, by + 37), "Xabar", font=F(30, False), fill='#7F8C99', anchor='lm')
        cx, cy = ex - 120, by + 37  # qisqich
        clip = Image.new('RGBA', (80, 80), (0, 0, 0, 0)); cd = ImageDraw.Draw(clip)
        cd.rounded_rectangle([26, 6, 54, 74], 14, outline='#B8C4D0', width=5); cd.rounded_rectangle([34, 18, 46, 60], 6, outline='#B8C4D0', width=4)
        clip = clip.rotate(-40, resample=Image.BICUBIC); im.paste(clip, (cx - 40, cy - 40), clip)
        d.ellipse([ex - 70, by + 7, ex - 10, by + 67], fill=BLUE)
        ring(cx - 52, cy - 52, cx + 52, cy + 52)
    elif i == 1:  # pastki menyu
        d.rounded_rectangle([sx + 10, sy + 20, ex - 10, ey - 150], 18, fill='#2A3A4C')
        for r in range(3):
            for c in range(3): d.rounded_rectangle([sx + 26 + c * 145, sy + 36 + r * 92, sx + 156 + c * 145, sy + 118 + r * 92], 10, fill='#3A4E63')
        by = ey - 130; d.rounded_rectangle([sx + 10, by, ex - 10, by + 115], 30, fill='#22303F')
        labs = ["Galereya", "Fayl", "Joylashuv"]
        for k, t in enumerate(labs):
            cx = sx + 85 + k * 150; col = BLUE if k == 2 else '#B8C4D0'
            if k == 2:
                d.ellipse([cx - 18, by + 18, cx + 18, by + 54], fill=col); d.polygon([(cx - 15, by + 44), (cx + 15, by + 44), (cx, by + 70)], fill=col); d.ellipse([cx - 7, by + 29, cx + 7, by + 43], fill='#22303F')
            else: d.rounded_rectangle([cx - 20, by + 20, cx + 20, by + 62], 6, outline=col, width=4)
            d.text((cx, by + 90), t, font=F(24), fill=col, anchor='mm')
        cx = sx + 385; ring(cx - 85, by - 8, cx + 85, by + 123)
    elif i == 2:  # xarita
        d.rounded_rectangle([sx + 10, sy + 20, ex - 10, ey - 20], 18, fill='#2C4A6B')
        for k in range(6): d.line([sx + 10, sy + 70 + k * 60, ex - 10, sy + 40 + k * 70], fill='#3E6187', width=10)
        for k in range(4): d.line([sx + 60 + k * 110, sy + 20, sx + 20 + k * 120, ey - 20], fill='#3E6187', width=8)
        px, py = (sx + ex) // 2 - 30, sy + 170
        d.ellipse([px - 30, py - 30, px + 30, py + 30], fill=RED); d.polygon([(px - 26, py + 14), (px + 26, py + 14), (px, py + 70)], fill=RED); d.ellipse([px - 11, py - 11, px + 11, py + 11], fill='#7A1010')
        cx, cy = ex - 75, ey - 85
        d.ellipse([cx - 42, cy - 42, cx + 42, cy + 42], fill='#22303F'); d.ellipse([cx - 22, cy - 22, cx + 22, cy + 22], outline=BLUE, width=6); d.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], fill=BLUE)
        ring(cx - 64, cy - 64, cx + 64, cy + 64)
    else:  # yuborish
        d.rounded_rectangle([sx + 10, sy + 20, ex - 10, sy + 170], 18, fill='#2C4A6B')
        by = sy + 200; d.rounded_rectangle([sx + 10, by, ex - 10, by + 220], 24, fill='#22303F')
        d.ellipse([sx + 30, by + 22, sx + 110, by + 102], fill=BLUE)
        d.text((sx + 130, by + 45), "Tanlangan joylashuvni", font=F(27), fill='#5AA9FF', anchor='lm'); d.text((sx + 130, by + 80), "yuborish", font=F(27), fill='#5AA9FF', anchor='lm')
        d.ellipse([sx + 30, by + 125, sx + 110, by + 205], fill='#3BAA55'); d.text((sx + 130, by + 165), "Jonli joylashuv…", font=F(26), fill='#59C277', anchor='lm')
        d.rounded_rectangle([sx + 18, by + 10, ex - 18, by + 115], 40, outline=RED, width=9)
    num(x + 14, y + 14, i + 1)
    d.text((x + cw // 2, y + ch - 55), cap[i], font=F(33), fill='white', anchor='mm')
d.text((W // 2, H - 45), "«GPS ni yoqing» chiqsa — «Yoqish» ni bosing", font=F(30, False), fill='#5B6B7B', anchor='mm')
im.save('joylashuv.png', optimize=True)
