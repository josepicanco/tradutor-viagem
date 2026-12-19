"""Gera os PNGs do ícone (mesmo desenho do icons/icon.svg). Uso: python tools/gerar_icones.py"""
import os
from PIL import Image, ImageDraw, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, '..', 'icons')

def fonte(tam):
    for nome in ('arialbd.ttf', 'Arial Bold.ttf', 'DejaVuSans-Bold.ttf'):
        try:
            return ImageFont.truetype(nome, tam)
        except OSError:
            pass
    return ImageFont.load_default()

def desenhar(tam, cantos=True):
    S = 4  # supersampling
    W = 512 * S
    img = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    s = lambda v: int(v * S)
    if cantos:
        d.rounded_rectangle([0, 0, W - 1, W - 1], radius=s(112), fill='#0b6e4f')
    else:
        d.rectangle([0, 0, W, W], fill='#0b6e4f')
    # balão branco
    d.rounded_rectangle([s(64), s(128), s(328), s(312)], radius=s(32), fill='#ffffff')
    d.polygon([(s(144), s(300)), (s(204), s(312)), (s(144), s(364))], fill='#ffffff')
    # balão verde-claro
    d.rounded_rectangle([s(200), s(232), s(448), s(408)], radius=s(32), fill='#7ee0b8')
    d.polygon([(s(316), s(400)), (s(376), s(400)), (s(376), s(460))], fill='#7ee0b8')
    f1, f2 = fonte(s(104)), fonte(s(96))
    d.text((s(196), s(220)), 'A', font=f1, fill='#0b6e4f', anchor='mm')
    d.text((s(324), s(330)), 'Ñ', font=f2, fill='#0b6e4f', anchor='mm')
    return img.resize((tam, tam), Image.LANCZOS)

desenhar(192, cantos=False).save(os.path.join(SAIDA, 'icon-192.png'))
desenhar(512, cantos=False).save(os.path.join(SAIDA, 'icon-512.png'))
desenhar(180, cantos=False).convert('RGB').save(os.path.join(SAIDA, 'apple-touch-icon.png'))
print('ok')
