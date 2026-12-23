from pathlib import Path
from PIL import Image

root = Path("android/app/src/main/res")
logo = Image.open("assets/lazisnu-logo.jpg").convert("RGB")
background = (0, 45, 15)

def make_icon(size):
    canvas = Image.new("RGB", (size, size), background)
    fitted = logo.copy()
    fitted.thumbnail((size, size), Image.Resampling.LANCZOS)
    canvas.paste(fitted, ((size - fitted.width) // 2, (size - fitted.height) // 2))
    return canvas

for density, size in {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}.items():
    folder = root / f"mipmap-{density}"
    folder.mkdir(parents=True, exist_ok=True)
    icon = make_icon(size)
    icon.save(folder / "ic_launcher.png", optimize=True)
    icon.save(folder / "ic_launcher_round.png", optimize=True)

# Adaptive icon foreground: preserve the full uploaded logo on a transparent square.
adaptive = root / "mipmap-xxxhdpi"
adaptive.mkdir(parents=True, exist_ok=True)
fg = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
mark = logo.convert("RGBA")
mark.thumbnail((400, 400), Image.Resampling.LANCZOS)
fg.alpha_composite(mark, ((432 - mark.width) // 2, (432 - mark.height) // 2))
fg.save(adaptive / "ic_launcher_foreground.png", optimize=True)

for folder in (root / "mipmap-anydpi-v26",):
    folder.mkdir(parents=True, exist_ok=True)
    xml = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
'''
    (folder / "ic_launcher.xml").write_text(xml)
    (folder / "ic_launcher_round.xml").write_text(xml)

values = root / "values"
values.mkdir(parents=True, exist_ok=True)
(values / "ic_launcher_background.xml").write_text('''<?xml version="1.0" encoding="utf-8"?>
<resources><color name="ic_launcher_background">#002D0F</color></resources>
''')
print("LAZISNU launcher icons generated from uploaded logo.")
