"""
Скрипт сильного сжатия картинок для браузерной 2D-игры (16-bit Pixel Art).

Что делает скрипт:
1. Проходит по папке 'assets' и всем её подпапкам.
2. Убирает невидимый шум нейросети (квантование до 128 цветов, как в настоящем 16-bit),
   сохраняя чёткие границы пикселей и прозрачный фон.
3. Создаёт рядом лёгкие копии .webp с качеством quality=80 (вес меньше в 6-10 раз).
4. Исходные .png файлы и код игры (.js) остаются нетронутыми.
"""

import os
from PIL import Image

ASSETS_DIR = "assets"
QUALITY = 90        # Сила сжатия (75-85 — идеально: вес падает в 8-10 раз, глаз разницы не видит)
COLORS = 128        # Ограничение палитры цветов (убирает шум нейросети и делает картинку еще аутентичнее)

for root, _, files in os.walk(ASSETS_DIR):
    for filename in files:
        if filename.lower().endswith(".png"):
            png_path = os.path.join(root, filename)
            webp_path = os.path.splitext(png_path)[0] + ".webp"

            with Image.open(png_path) as img:
                # Переводим в RGBA, убираем микрошум нейросети через палитру и сохраняем в сжатый WebP
                img_rgba = img.convert("RGBA")
                img_quant = img_rgba.quantize(colors=COLORS, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
                img_quant.save(webp_path, "WEBP", quality=QUALITY, method=6)

            old_kb = os.path.getsize(png_path) / 1024
            new_kb = os.path.getsize(webp_path) / 1024
            print(f"{filename}: {old_kb:.0f} КБ -> {new_kb:.0f} КБ")
