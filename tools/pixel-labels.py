# 주머니 오락기의 게임팩 스티커(shots/px)를 섬네일 그림에서 만듭니다. 섬네일을 더하거나 바꾼 뒤에 실행합니다.
# python3 -m pip install pillow; python3 tools/pixel-labels.py
from pathlib import Path
from PIL import Image, ImageEnhance
shots = Path(__file__).resolve().parent.parent / 'shots'
(shots / 'px').mkdir(exist_ok=True)
for f in sorted(shots.glob('*.webp')):
    im = Image.open(f).convert('RGB').resize((88, 55), Image.LANCZOS)
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.2)).enhance(1.1)
    im.quantize(32, dither=0).convert('RGB').save(shots / 'px' / f.name, lossless=True)
