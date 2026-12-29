import math
import os
import subprocess
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

# ─── CONFIG ──────────────────────────────────────────────────────────────────
W, H = 1080, 1920
FPS = 30
DURATION = 30.0
TOTAL_FRAMES = int(FPS * DURATION)  # 900 frames

BASE_DIR = r"D:\AI world reel"
ASSETS_DIR = os.path.join(BASE_DIR, "public", "assets")
OUT_DIR = os.path.join(BASE_DIR, "shameerverse-reel")
SNAP_DIR = os.path.join(OUT_DIR, "snapshots")
AVATAR_PATH = os.path.join(OUT_DIR, "assets", "shameer_avatar.jpg")
OUT_MP4 = os.path.join(OUT_DIR, "SHAMEERVERSE_30S_REEL.mp4")

os.makedirs(SNAP_DIR, exist_ok=True)

# Fonts (Windows system fonts with luxury serif + modern geometric sans)
def load_font(candidates, size):
    for name in candidates:
        path = os.path.join(r"C:\Windows\Fonts", name)
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()

FONT_LUX_XL = load_font(["georgiab.ttf", "georgia.ttf"], 94)
FONT_LUX_LG = load_font(["georgiab.ttf", "georgia.ttf"], 72)
FONT_LUX_MD = load_font(["georgiab.ttf", "georgia.ttf"], 46)
FONT_SANS_LG = load_font(["bahnschrift.ttf", "segoeuib.ttf", "arialbd.ttf"], 48)
FONT_SANS_MD = load_font(["bahnschrift.ttf", "segoeui.ttf", "arial.ttf"], 34)
FONT_SANS_SM = load_font(["bahnschrift.ttf", "segoeui.ttf", "arial.ttf"], 25)
FONT_MONO_SM = load_font(["consolab.ttf", "consola.ttf"], 26)
FONT_CURRENCY_NUM = load_font(["georgiab.ttf", "georgia.ttf"], 78)
FONT_CURRENCY_SM = load_font(["bahnschrift.ttf", "arialbd.ttf"], 22)

# Palette
GOLD = (232, 195, 98)
GOLD_BRIGHT = (252, 232, 162)
GOLD_DARK = (165, 122, 34)
CYAN = (56, 218, 240)
AMETHYST = (176, 102, 255)
AMETHYST_LIGHT = (230, 198, 255)
WHITE = (248, 248, 252)
MUTED = (196, 204, 220)
OBSIDIAN = (7, 9, 15)


# ─── HELPERS ─────────────────────────────────────────────────────────────────
def ease_out_cubic(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 1.0 - (1.0 - x) ** 3


def ease_in_out(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return x * x * (3.0 - 2.0 * x)


def smooth_step(edge0: float, edge1: float, x: float) -> float:
    if edge1 == edge0:
        return 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def load_cover(path: str, scale: float = 1.0) -> Image.Image:
    im = Image.open(path).convert("RGB")
    tw, th = int(W * scale), int(H * scale)
    src_r = im.width / im.height
    dst_r = tw / th
    if src_r > dst_r:
        nh = th
        nw = int(nh * src_r)
    else:
        nw = tw
        nh = int(nw / src_r)
    return im.resize((nw, nh), Image.Resampling.LANCZOS)


def ken_burns(src: Image.Image, p: float, z0: float, z1: float, cx0: float, cy0: float, cx1: float, cy1: float) -> Image.Image:
    """Crop a 1080x1920 cinema viewport smoothly from an oversized source plate."""
    p_e = ease_in_out(p)
    z = z0 + (z1 - z0) * p_e
    cx = cx0 + (cx1 - cx0) * p_e
    cy = cy0 + (cy1 - cy0) * p_e

    # Compute window size relative to source so aspect matches W:H
    src_w, src_h = src.size
    base_h = min(src_h, src_w * H / W)
    base_w = base_h * W / H
    win_w = base_w / z
    win_h = base_h / z

    x0 = cx * src_w - win_w / 2.0
    y0 = cy * src_h - win_h / 2.0
    x0 = max(0.0, min(src_w - win_w, x0))
    y0 = max(0.0, min(src_h - win_h, y0))

    crop = src.crop((int(x0), int(y0), int(x0 + win_w), int(y0 + win_h)))
    return crop.resize((W, H), Image.Resampling.BILINEAR)


def cinema_grade(img: Image.Image, vignette_mask: np.ndarray, grain_strength: float = 4.0, seed: int = 0, tint=(0.98, 0.99, 1.03)) -> Image.Image:
    arr = np.asarray(img, dtype=np.float32)
    # Subtle teal-obsidian cinema balance
    arr[..., 0] *= tint[0]
    arr[..., 1] *= tint[1]
    arr[..., 2] *= tint[2]
    # Apply vignette + top/bottom dark gradient for readable cinema titles
    arr *= vignette_mask
    # Subtle seeded film grain
    if grain_strength > 0:
        rng = np.random.default_rng(seed)
        noise = rng.normal(0.0, grain_strength, (H // 2, W // 2, 1)).astype(np.float32)
        noise_full = np.repeat(np.repeat(noise, 2, axis=0), 2, axis=1)
        arr += noise_full
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    return Image.fromarray(arr, mode="RGB")


def make_vignette() -> np.ndarray:
    y = np.linspace(-1.0, 1.0, H, dtype=np.float32)[:, None]
    x = np.linspace(-1.0, 1.0, W, dtype=np.float32)[None, :]
    r = np.sqrt((x * 0.92) ** 2 + (y * 0.85) ** 2)
    vig = 1.0 - 0.58 * np.clip((r - 0.25) / 1.0, 0.0, 1.0) ** 1.7
    # Extra bottom darkening for ultra-clean title legibility
    bot = 1.0 - 0.52 * np.clip((y - 0.30) / 0.70, 0.0, 1.0) ** 1.5
    top = 1.0 - 0.32 * np.clip((-y - 0.55) / 0.45, 0.0, 1.0) ** 1.5
    mask = np.clip(vig * bot * top, 0.16, 1.0)
    return mask[..., None]


def draw_tracked_text(draw: ImageDraw.ImageDraw, text: str, cx: int, y: int, font: ImageFont.FreeTypeFont, color, tracking: int = 8, alpha: float = 1.0, shadow: bool = True):
    if alpha <= 0.01:
        return
    a = int(max(0.0, min(1.0, alpha)) * 255)
    # Measure total width
    widths = []
    for ch in text:
        bb = draw.textbbox((0, 0), ch, font=font)
        widths.append(bb[2] - bb[0])
    total_w = sum(widths) + tracking * max(0, len(text) - 1)
    x = cx - total_w // 2
    for ch, cw in zip(text, widths):
        if shadow:
            draw.text((x + 2, y + 4), ch, font=font, fill=(0, 0, 0, int(a * 0.75)))
            draw.text((x, y + 2), ch, font=font, fill=(0, 0, 0, int(a * 0.45)))
        draw.text((x, y), ch, font=font, fill=(color[0], color[1], color[2], a))
        x += cw + tracking


def draw_gold_rule(draw: ImageDraw.ImageDraw, cx: int, y: int, half_w: int, alpha: float = 1.0, color=GOLD):
    if alpha <= 0.01 or half_w <= 2:
        return
    a = int(max(0.0, min(1.0, alpha)) * 255)
    draw.line([(cx - half_w, y), (cx + half_w, y)], fill=(color[0], color[1], color[2], a), width=2)
    # Center diamond accent
    d = 5
    draw.polygon([(cx, y - d), (cx + d, y), (cx, y + d), (cx - d, y)], fill=(GOLD_BRIGHT[0], GOLD_BRIGHT[1], GOLD_BRIGHT[2], a))


def draw_amethyst_gem(draw: ImageDraw.ImageDraw, cx: int, cy: int, rx: int, ry: int, alpha: int = 255):
    top = (cx, cy - ry)
    right = (cx + rx, cy)
    bot = (cx, cy + ry)
    left = (cx - rx, cy)
    draw.polygon([top, right, bot, left], fill=(158, 72, 245, alpha))
    draw.polygon([top, right, (cx, cy)], fill=(235, 205, 255, int(alpha * 0.75)))
    draw.polygon([top, (cx, cy), left], fill=(195, 132, 255, int(alpha * 0.85)))
    draw.polygon([(cx, cy), right, bot], fill=(102, 34, 178, alpha))
    draw.polygon([(cx, cy), bot, left], fill=(76, 22, 135, alpha))
    draw.line([top, right, bot, left, top], fill=(240, 218, 255, int(alpha * 0.85)), width=2)


# ─── PRE-BUILD BESPOKE HIGH-CRAFT VISUAL ASSETS ──────────────────────────────
def build_aureon_flag_base(fw: int = 760, fh: int = 456) -> np.ndarray:
    """High-res Sovereign Republic of Aureon Flag matching AureonFlag.tsx."""
    im = Image.new("RGBA", (fw, fh), (10, 14, 24, 255))
    arr = np.zeros((fh, fw, 4), dtype=np.float32)
    yy, xx = np.mgrid[0:fh, 0:fw]
    grad = np.clip((xx / fw) * 0.55 + (yy / fh) * 0.45, 0.0, 1.0)
    arr[..., 0] = 8 + grad * 14
    arr[..., 1] = 11 + grad * 18
    arr[..., 2] = 20 + grad * 30
    arr[..., 3] = 255
    # Subtle woven silk texture
    weave = (np.sin(xx * 0.85) * np.sin(yy * 0.85)) * 2.5
    arr[..., :3] += weave[..., None]
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGBA")

    d = ImageDraw.Draw(im)
    # Metallic gold upward chevron
    chevron_pts = [
        (0, int(fh * 0.77)),
        (fw // 2, int(fh * 0.38)),
        (fw, int(fh * 0.77)),
        (fw, int(fh * 0.85)),
        (fw // 2, int(fh * 0.46)),
        (0, int(fh * 0.85)),
    ]
    d.polygon(chevron_pts, fill=(216, 174, 72, 245))
    d.line([(0, int(fh * 0.77)), (fw // 2, int(fh * 0.38)), (fw, int(fh * 0.77))], fill=(252, 232, 162, 220), width=3)

    # Cyan horizon meridian line
    ly = int(fh * 0.90)
    d.rectangle([0, ly - 5, fw, ly + 5], fill=(56, 218, 240, 225))
    d.line([(0, ly), (fw, ly)], fill=(205, 252, 255, 220), width=2)

    # Sovereign circle + amethyst crystal emblem
    cx, cy = fw // 2, int(fh * 0.40)
    r = int(fh * 0.21)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(232, 195, 98, 230), width=4)
    r2 = r + 10
    d.ellipse([cx - r2, cy - r2, cx + r2, cy + r2], outline=(232, 195, 98, 95), width=2)
    draw_amethyst_gem(d, cx, cy, int(fh * 0.125), int(fh * 0.195), 255)

    # Fine gold outer trim
    d.rectangle([2, 2, fw - 3, fh - 3], outline=(232, 195, 98, 130), width=3)
    return np.asarray(im, dtype=np.float32)


def render_waving_flag(base: np.ndarray, t: float, ox: int, oy: int) -> Image.Image:
    """Apply smooth 3D sinusoidal silk cloth wave & specular shading to flag."""
    fh, fw, _ = base.shape
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d_pole = ImageDraw.Draw(canvas)

    # Sleek brushed-gold flagpole on the left
    pole_x = ox - 14
    d_pole.rectangle([pole_x - 8, oy - 70, pole_x + 8, H], fill=(120, 92, 34, 255))
    d_pole.rectangle([pole_x - 4, oy - 70, pole_x + 3, H], fill=(244, 214, 128, 255))
    d_pole.ellipse([pole_x - 20, oy - 102, pole_x + 20, oy - 62], fill=(238, 200, 102, 255), outline=(255, 240, 190, 255), width=2)

    # Wave displacement (anchored at left pole x=0)
    out_h = fh + 120
    out_w = fw + 30
    out = np.zeros((out_h, out_w, 4), dtype=np.uint8)
    xs = np.arange(fw, dtype=np.float32)
    amp = (xs / fw) ** 1.15
    dy = (np.sin(xs * 0.022 - t * 4.2) * 26.0 + np.sin(xs * 0.045 - t * 2.7) * 9.0) * amp
    shade = 1.0 + (np.cos(xs * 0.022 - t * 4.2) * 0.24 + np.cos(xs * 0.045 - t * 2.7) * 0.10) * amp

    # Column-wise slice for super crisp fast cloth ripple
    for i in range(fw):
        y_shift = int(round(60 + dy[i]))
        col = base[:, i, :].copy()
        col[..., :3] = np.clip(col[..., :3] * shade[i], 0, 255)
        out[y_shift : y_shift + fh, i, :] = col.astype(np.uint8)

    flag_img = Image.fromarray(out, mode="RGBA")
    # Soft drop shadow behind flag
    shadow = Image.new("RGBA", flag_img.size, (0, 0, 0, 0))
    alpha_ch = flag_img.split()[3]
    shadow.paste((0, 0, 0, 165), mask=alpha_ch)
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))

    canvas.alpha_composite(shadow, (ox + 18, oy - 42))
    canvas.alpha_composite(flag_img, (ox, oy - 60))
    return canvas


def draw_currency_symbol(draw: ImageDraw.ImageDraw, cx: int, cy: int, size: int, color=GOLD_BRIGHT, inner=AMETHYST, alpha: int = 255):
    """Crisp vector diamond currency mark (◈) so it never renders as a missing-glyph box."""
    outer = [(cx, cy - size), (cx + size, cy), (cx, cy + size), (cx - size, cy)]
    s2 = int(size * 0.46)
    core = [(cx, cy - s2), (cx + s2, cy), (cx, cy + s2), (cx - s2, cy)]
    draw.polygon(outer, outline=(color[0], color[1], color[2], alpha), fill=(color[0], color[1], color[2], int(alpha * 0.16)))
    draw.line(outer + [outer[0]], fill=(color[0], color[1], color[2], alpha), width=max(2, size // 8))
    draw.polygon(core, fill=(inner[0], inner[1], inner[2], alpha))


def build_aureon_banknote(bw: int = 860, bh: int = 410) -> Image.Image:
    """Luxury matte-obsidian, metallic-gold & amethyst sovereign banknote."""
    im = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Rounded dark polymer card body
    d.rounded_rectangle([0, 0, bw - 1, bh - 1], radius=24, fill=(14, 16, 24, 255), outline=(228, 190, 92, 245), width=4)
    d.rounded_rectangle([14, 14, bw - 15, bh - 15], radius=18, outline=(228, 190, 92, 110), width=2)

    # Subtle geometric guilloché lines
    for i in range(0, bw, 28):
        pts = [(i + x, int(bh * 0.52 + math.sin((i + x) * 0.025) * 70)) for x in range(0, 180, 12) if i + x < bw - 20]
        if len(pts) > 1:
            d.line(pts, fill=(176, 102, 255, 24), width=1)
    for k in range(6):
        r = 110 + k * 24
        d.ellipse([bw // 2 - r, bh // 2 - r, bw // 2 + r, bh // 2 + r], outline=(232, 195, 98, 22), width=1)

    # Vertical security foil stripe on left
    d.rectangle([58, 16, 78, bh - 16], fill=(56, 218, 240, 160))
    d.rectangle([65, 16, 71, bh - 16], fill=(230, 252, 255, 215))

    # Header & Sovereign identity
    d.text((112, 42), "SOVEREIGN REPUBLIC OF AUREON", font=FONT_CURRENCY_SM, fill=(232, 195, 98, 240))
    d.text((112, 74), "CENTRAL RESERVE · VIREX BAY", font=load_font(["consola.ttf", "arial.ttf"], 17), fill=(168, 180, 200, 210))

    # Big denomination with crisp vector ◈ symbol
    draw_currency_symbol(d, 146, 182, 28, GOLD_BRIGHT, AMETHYST, 255)
    d.text((192, 138), "1,000", font=FONT_CURRENCY_NUM, fill=(252, 232, 162, 255))
    d.text((116, 232), "ONE THOUSAND AUREON CREDITS", font=FONT_CURRENCY_SM, fill=(226, 232, 244, 220))

    # Bottom serial + signature lines
    d.text((116, 326), "SHV-2026-000001", font=FONT_MONO_SM, fill=(56, 218, 240, 225))
    d.text((116, 358), "FOUNDER SERIES · LEGAL TENDER", font=load_font(["bahnschrift.ttf", "arial.ttf"], 16), fill=(180, 186, 200, 190))

    # Amethyst emblem seal on right
    cx, cy = bw - 165, bh // 2
    d.ellipse([cx - 92, cy - 92, cx + 92, cy + 92], fill=(24, 18, 38, 210), outline=(232, 195, 98, 220), width=3)
    d.ellipse([cx - 76, cy - 76, cx + 76, cy + 76], outline=(176, 102, 255, 135), width=2)
    draw_amethyst_gem(d, cx, cy, 46, 68, 255)
    draw_currency_symbol(d, bw - 216, 54, 10, GOLD_BRIGHT, AMETHYST, 235)
    d.text((bw - 196, 42), "1000", font=FONT_CURRENCY_SM, fill=(232, 195, 98, 230))
    return im


def build_sovereign_coin(size: int = 340) -> Image.Image:
    """Heavy milled metallic gold & obsidian sovereign coin with amethyst crystal."""
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = size // 2
    r = size // 2 - 12
    # Outer milled gold rim
    d.ellipse([c - r, c - r, c + r, c + r], fill=(214, 170, 68, 255), outline=(255, 238, 176, 255), width=5)
    # Inner obsidian enamel face
    ri = r - 24
    d.ellipse([c - ri, c - ri, c + ri, c + ri], fill=(16, 18, 28, 255), outline=(244, 214, 126, 220), width=3)
    # Milled notches around edge
    for k in range(48):
        ang = k * (2 * math.pi / 48)
        x1, y1 = c + math.cos(ang) * (r - 16), c + math.sin(ang) * (r - 16)
        x2, y2 = c + math.cos(ang) * (r - 4), c + math.sin(ang) * (r - 4)
        d.line([(x1, y1), (x2, y2)], fill=(120, 86, 22, 180), width=2)
    # Inner crystal
    draw_amethyst_gem(d, c, c - 8, 56, 82, 255)
    # Tiny crisp label
    draw_tracked_text(d, "AUREON", c, c + 84, load_font(["bahnschrift.ttf", "arialbd.ttf"], 22), GOLD_BRIGHT, tracking=5, shadow=False)
    return im


def apply_sheen(im: Image.Image, p: float) -> Image.Image:
    """Animated diagonal metallic light sweep across banknote or coin."""
    bw, bh = im.size
    arr = np.asarray(im, dtype=np.float32)
    yy, xx = np.mgrid[0:bh, 0:bw]
    diag = (xx / bw) + (yy / bh) * 0.45
    pos = -0.35 + p * 1.95
    band = np.exp(-((diag - pos) / 0.13) ** 2) * 0.55
    mask = arr[..., 3:4] / 255.0
    arr[..., 0] = np.clip(arr[..., 0] + band * 255 * 1.0 * mask[..., 0], 0, 255)
    arr[..., 1] = np.clip(arr[..., 1] + band * 255 * 0.92 * mask[..., 0], 0, 255)
    arr[..., 2] = np.clip(arr[..., 2] + band * 255 * 0.72 * mask[..., 0], 0, 255)
    return Image.fromarray(arr.astype(np.uint8), mode="RGBA")


def build_shameer_halo_portrait(size: int = 720) -> Image.Image:
    """Extract Shameer cleanly from the uploaded circular avatar with a luxury glow halo."""
    raw = Image.open(AVATAR_PATH).convert("RGB")
    rw, rh = raw.size
    # Sample a clean inner circle crop around the actual portrait circle inside the uploaded image
    # In the uploaded image, the circular portrait fills nearly the full width with dark padding around it.
    crop_d = int(min(rw, rh) * 0.66)
    cx, cy = rw // 2, int(rh * 0.505)
    face = raw.crop((cx - crop_d // 2, cy - crop_d // 2, cx + crop_d // 2, cy + crop_d // 2))
    face = face.resize((size, size), Image.Resampling.LANCZOS).convert("RGBA")
    # Crisp slight cinematic polish
    face_rgb = ImageEnhance.Contrast(face.convert("RGB")).enhance(1.08)
    face_rgb = ImageEnhance.Sharpness(face_rgb).enhance(1.15)
    face = face_rgb.convert("RGBA")

    # Anti-aliased circular mask
    mask = Image.new("L", (size * 2, size * 2), 0)
    md = ImageDraw.Draw(mask)
    md.ellipse([0, 0, size * 2 - 1, size * 2 - 1], fill=255)
    mask = mask.resize((size, size), Image.Resampling.LANCZOS)
    face.putalpha(mask)

    # Compose onto padded halo canvas
    pad = 80
    out = Image.new("RGBA", (size + pad * 2, size + pad * 2), (0, 0, 0, 0))
    od = ImageDraw.Draw(out)
    # Soft outer cyan + gold glow rings
    od.ellipse([pad - 24, pad - 24, pad + size + 24, pad + size + 24], outline=(176, 102, 255, 85), width=14)
    out = out.filter(ImageFilter.GaussianBlur(16))
    od = ImageDraw.Draw(out)
    od.ellipse([pad - 8, pad - 8, pad + size + 8, pad + size + 8], outline=(232, 195, 98, 225), width=5)
    od.ellipse([pad - 18, pad - 18, pad + size + 18, pad + size + 18], outline=(56, 218, 240, 120), width=2)
    out.alpha_composite(face, (pad, pad))
    return out


# Deterministic luxury bokeh / dust particles
def make_particles(count: int = 38):
    rng = np.random.default_rng(2026)
    pts = []
    for _ in range(count):
        pts.append((
            float(rng.uniform(0, W)),
            float(rng.uniform(0, H)),
            float(rng.uniform(1.8, 5.2)),
            float(rng.uniform(18, 65)),  # upward speed px/s
            float(rng.uniform(0.0, 6.28)),
            rng.choice(["gold", "cyan", "amethyst"]),
        ))
    return pts


def draw_particles(layer: Image.Image, particles, t: float, opacity: float = 0.65):
    d = ImageDraw.Draw(layer)
    for x0, y0, r, spd, ph, kind in particles:
        y = (y0 - t * spd) % H
        x = x0 + math.sin(t * 0.9 + ph) * 20.0
        tw = 0.45 + 0.55 * math.sin(t * 2.4 + ph)
        a = int(tw * opacity * 155)
        col = GOLD_BRIGHT if kind == "gold" else (CYAN if kind == "cyan" else AMETHYST_LIGHT)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(col[0], col[1], col[2], a))


# ─── MAIN RENDERER ───────────────────────────────────────────────────────────
def main():
    print("[1/4] Loading high-res photorealistic SHAMEERVERSE assets...")
    vig_mask = make_vignette()
    particles = make_particles(42)

    plate_virex = load_cover(os.path.join(ASSETS_DIR, "virex_bay_hero.jpg"), scale=1.22)
    plate_hq = load_cover(os.path.join(ASSETS_DIR, "founder_hq_hero.jpg"), scale=1.22)
    plate_lobby = load_cover(os.path.join(ASSETS_DIR, "zcloud_hq_lobby.jpg"), scale=1.22)
    plate_jet = load_cover(os.path.join(ASSETS_DIR, "zcloud_private_jet.jpg"), scale=1.22)

    # Pre-blurred atmospheric backdrops for Flag / Currency / Hero / Outro
    bg_virex_blur = plate_virex.resize((W, H), Image.Resampling.BILINEAR).filter(ImageFilter.GaussianBlur(24))
    bg_virex_blur = ImageEnhance.Brightness(bg_virex_blur).enhance(0.42)
    bg_hq_blur = plate_hq.resize((W, H), Image.Resampling.BILINEAR).filter(ImageFilter.GaussianBlur(26))
    bg_hq_blur = ImageEnhance.Brightness(bg_hq_blur).enhance(0.40)
    bg_dark_marble = plate_lobby.resize((W, H), Image.Resampling.BILINEAR).filter(ImageFilter.GaussianBlur(34))
    bg_dark_marble = ImageEnhance.Brightness(bg_dark_marble).enhance(0.28)

    print("[2/4] Crafting bespoke Aureon Flag, Aureon Credit Banknote, Coin & Shameer Halo...")
    flag_base = build_aureon_flag_base(760, 456)
    banknote = build_aureon_banknote(860, 410)
    coin = build_sovereign_coin(300)
    shameer_halo_lg = build_shameer_halo_portrait(680)
    shameer_halo_sm = build_shameer_halo_portrait(440)
    flag_badge = Image.fromarray(flag_base.astype(np.uint8), mode="RGBA").resize((120, 72), Image.Resampling.LANCZOS)

    # Scene schedule (total = 30.0s)
    scenes = [
        ("hook", 0.0, 3.5),
        ("sovereign", 3.5, 7.5),
        ("flag", 7.5, 11.5),
        ("currency", 11.5, 15.5),
        ("penthouse", 15.5, 19.5),
        ("zcloud", 19.5, 23.5),
        ("jet", 23.5, 26.8),
        ("outro", 26.8, 30.0),
    ]
    TRANS = 0.45  # smooth crossfade overlap

    def render_scene(name: str, lt: float, dur: float, gt: float) -> Image.Image:
        p = max(0.0, min(1.0, lt / dur))
        # Text animation envelope: fast crisp enter, clean hold, soft exit
        t_in = ease_out_cubic(min(1.0, lt / 0.65))
        t_out = 1.0 - smooth_step(dur - 0.50, dur, lt)
        t_alpha = t_in * t_out
        y_lift = int((1.0 - t_in) * 28)

        if name == "hook":
            bg = ken_burns(plate_virex, p, 1.04, 1.26, 0.50, 0.54, 0.52, 0.34)
            frame = cinema_grade(bg, vig_mask, grain_strength=3.5, seed=int(gt * FPS), tint=(0.98, 0.96, 1.06))
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            draw_particles(ov, particles, gt, 0.75)
            d = ImageDraw.Draw(ov)
            draw_tracked_text(d, "WHAT IF...", W // 2, 1280 + y_lift, FONT_SANS_LG, CYAN, tracking=14, alpha=t_alpha)
            draw_gold_rule(d, W // 2, 1365 + y_lift, int(190 * t_in), alpha=t_alpha)
            draw_tracked_text(d, "SHAMEERVERSE", W // 2, 1396 + y_lift, FONT_LUX_XL, GOLD_BRIGHT, tracking=8, alpha=t_alpha)
            draw_tracked_text(d, "HIS OWN WORLD", W // 2, 1525 + y_lift, FONT_SANS_MD, WHITE, tracking=10, alpha=t_alpha * 0.9)
            return Image.alpha_composite(frame.convert("RGBA"), ov).convert("RGB")

        elif name == "sovereign":
            bg = ken_burns(bg_hq_blur, p, 1.0, 1.08, 0.5, 0.5, 0.5, 0.48)
            frame = cinema_grade(bg, vig_mask, grain_strength=3.0, seed=int(gt * FPS), tint=(1.02, 0.99, 1.02))
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            draw_particles(ov, particles, gt, 0.65)
            # Slow push-in on crisp 1197x1304 Shameer portrait
            sc = 0.96 + 0.09 * ease_in_out(p)
            pw = int(shameer_halo_lg.width * sc)
            ph = int(shameer_halo_lg.height * sc)
            hero = shameer_halo_lg.resize((pw, ph), Image.Resampling.BILINEAR)
            ov.alpha_composite(hero, (W // 2 - pw // 2, 410 - ph // 2 + int(y_lift * 0.5) + 340))
            d = ImageDraw.Draw(ov)
            draw_tracked_text(d, "THE FOUNDER", W // 2, 1295 + y_lift, FONT_SANS_SM, CYAN, tracking=12, alpha=t_alpha)
            draw_tracked_text(d, "SHAMEER", W // 2, 1345 + y_lift, FONT_LUX_XL, GOLD_BRIGHT, tracking=12, alpha=t_alpha)
            draw_gold_rule(d, W // 2, 1468 + y_lift, int(170 * t_in), alpha=t_alpha)
            draw_tracked_text(d, "BILLIONAIRE ARCHITECT  ·  VIREX BAY", W // 2, 1498 + y_lift, FONT_SANS_SM, MUTED, tracking=5, alpha=t_alpha)
            return Image.alpha_composite(frame.convert("RGBA"), ov).convert("RGB")

        elif name == "flag":
            bg = ken_burns(bg_virex_blur, p, 1.02, 1.12, 0.48, 0.52, 0.54, 0.44)
            frame = cinema_grade(bg, vig_mask, grain_strength=3.0, seed=int(gt * FPS), tint=(0.98, 0.98, 1.05))
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            draw_particles(ov, particles, gt, 0.60)
            flag_layer = render_waving_flag(flag_base, gt, ox=160, oy=560)
            ov.alpha_composite(flag_layer, (0, 0))
            d = ImageDraw.Draw(ov)
            draw_tracked_text(d, "HIS OWN COUNTRY & FLAG", W // 2, 1255 + y_lift, FONT_SANS_SM, CYAN, tracking=10, alpha=t_alpha)
            draw_tracked_text(d, "SOVEREIGN REPUBLIC", W // 2, 1316 + y_lift, FONT_LUX_MD, WHITE, tracking=5, alpha=t_alpha)
            draw_tracked_text(d, "OF AUREON", W // 2, 1384 + y_lift, FONT_LUX_LG, GOLD_BRIGHT, tracking=10, alpha=t_alpha)
            draw_gold_rule(d, W // 2, 1492 + y_lift, int(185 * t_in), alpha=t_alpha)
            draw_tracked_text(d, "CAPITAL: VIREX BAY  ·  EST. 2026", W // 2, 1522 + y_lift, FONT_MONO_SM, MUTED, tracking=4, alpha=t_alpha)
            return Image.alpha_composite(frame.convert("RGBA"), ov).convert("RGB")

        elif name == "currency":
            bg = ken_burns(bg_dark_marble, p, 1.0, 1.10, 0.5, 0.5, 0.5, 0.46)
            frame = cinema_grade(bg, vig_mask, grain_strength=3.2, seed=int(gt * FPS), tint=(1.03, 0.99, 1.02))
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            draw_particles(ov, particles, gt, 0.70)
            # Soft amethyst + gold radial glow behind currency
            glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            gd = ImageDraw.Draw(glow)
            gd.ellipse([140, 420, 940, 1120], fill=(158, 72, 245, 58))
            gd.ellipse([260, 520, 820, 1020], fill=(232, 195, 98, 45))
            glow = glow.filter(ImageFilter.GaussianBlur(70))
            ov.alpha_composite(glow, (0, 0))

            # Animated banknote tilt + floating drift + diagonal sheen
            bn = apply_sheen(banknote, ease_in_out(p))
            angle = -5.5 + 3.0 * ease_in_out(p)
            bn_rot = bn.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
            float_y = int(math.sin(gt * 1.9) * 14)
            bx = W // 2 - bn_rot.width // 2
            by = 540 - bn_rot.height // 2 + float_y + int(y_lift * 0.6)
            ov.alpha_composite(bn_rot, (bx, by))

            # Floating Sovereign Coin with subtle breathing 3D spin illusion (horizontal cosine scale)
            spin = 0.72 + 0.28 * abs(math.cos(lt * 1.25))
            cw = max(40, int(coin.width * spin))
            cn = apply_sheen(coin, (p * 1.4) % 1.0).resize((cw, coin.height), Image.Resampling.BILINEAR)
            cx_pos = W // 2 - cw // 2 + 230
            cy_pos = 885 - float_y // 2 - coin.height // 2
            ov.alpha_composite(cn, (cx_pos, cy_pos))

            d = ImageDraw.Draw(ov)
            draw_tracked_text(d, "HIS OWN CURRENCY", W // 2, 1280 + y_lift, FONT_SANS_SM, CYAN, tracking=12, alpha=t_alpha)
            draw_tracked_text(d, "AUREON CREDIT", W // 2, 1335 + y_lift, FONT_LUX_LG, GOLD_BRIGHT, tracking=8, alpha=t_alpha)
            draw_gold_rule(d, W // 2, 1438 + y_lift, int(185 * t_in), alpha=t_alpha)
            draw_currency_symbol(d, W // 2 - 205, 1484 + y_lift, 12, GOLD_BRIGHT, AMETHYST, int(255 * t_alpha))
            draw_tracked_text(d, "1 : 1 SOVEREIGN PEG", W // 2 + 24, 1470 + y_lift, FONT_MONO_SM, WHITE, tracking=5, alpha=t_alpha)
            return Image.alpha_composite(frame.convert("RGBA"), ov).convert("RGB")

        elif name == "penthouse":
            bg = ken_burns(plate_hq, p, 1.03, 1.20, 0.36, 0.50, 0.62, 0.48)
            frame = cinema_grade(bg, vig_mask, grain_strength=3.6, seed=int(gt * FPS), tint=(1.04, 1.0, 0.96))
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            draw_particles(ov, particles, gt, 0.55)
            d = ImageDraw.Draw(ov)
            draw_tracked_text(d, "07:00 AM  ·  88TH FLOOR", W // 2, 1315 + y_lift, FONT_MONO_SM, GOLD_BRIGHT, tracking=6, alpha=t_alpha)
            draw_tracked_text(d, "PENTHOUSE HQ", W // 2, 1370 + y_lift, FONT_LUX_LG, WHITE, tracking=8, alpha=t_alpha)
            draw_gold_rule(d, W // 2, 1474 + y_lift, int(160 * t_in), alpha=t_alpha)
            draw_tracked_text(d, "VIEW OVER VIREX BAY", W // 2, 1506 + y_lift, FONT_SANS_SM, CYAN, tracking=10, alpha=t_alpha)
            return Image.alpha_composite(frame.convert("RGBA"), ov).convert("RGB")

        elif name == "zcloud":
            bg = ken_burns(plate_lobby, p, 1.02, 1.24, 0.50, 0.56, 0.50, 0.42)
            frame = cinema_grade(bg, vig_mask, grain_strength=3.5, seed=int(gt * FPS), tint=(0.98, 1.01, 1.04))
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            draw_particles(ov, particles, gt, 0.50)
            d = ImageDraw.Draw(ov)
            draw_tracked_text(d, "THE EMPIRE", W // 2, 1310 + y_lift, FONT_SANS_SM, CYAN, tracking=14, alpha=t_alpha)
            draw_tracked_text(d, "ZCLOUD DIGITECH", W // 2, 1368 + y_lift, FONT_LUX_LG, GOLD_BRIGHT, tracking=6, alpha=t_alpha)
            draw_gold_rule(d, W // 2, 1472 + y_lift, int(190 * t_in), alpha=t_alpha)
            draw_tracked_text(d, "540+ BUILDERS  ·  GLOBAL HQ", W // 2, 1504 + y_lift, FONT_SANS_SM, WHITE, tracking=8, alpha=t_alpha)
            return Image.alpha_composite(frame.convert("RGBA"), ov).convert("RGB")

        elif name == "jet":
            bg = ken_burns(plate_jet, p, 1.04, 1.22, 0.42, 0.50, 0.68, 0.44)
            frame = cinema_grade(bg, vig_mask, grain_strength=3.5, seed=int(gt * FPS), tint=(1.05, 0.99, 0.94))
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            draw_particles(ov, particles, gt, 0.45)
            d = ImageDraw.Draw(ov)
            draw_tracked_text(d, "40,000 FT ABOVE CLOUDS", W // 2, 1318 + y_lift, FONT_MONO_SM, GOLD_BRIGHT, tracking=6, alpha=t_alpha)
            draw_tracked_text(d, "GLOBAL LAUNCH", W // 2, 1372 + y_lift, FONT_LUX_LG, WHITE, tracking=8, alpha=t_alpha)
            draw_gold_rule(d, W // 2, 1474 + y_lift, int(170 * t_in), alpha=t_alpha)
            draw_tracked_text(d, "PRIVATE FLEET  ·  NO LIMITS", W // 2, 1506 + y_lift, FONT_SANS_SM, CYAN, tracking=8, alpha=t_alpha)
            return Image.alpha_composite(frame.convert("RGBA"), ov).convert("RGB")

        else:  # outro
            bg = ken_burns(bg_virex_blur, p, 1.08, 1.16, 0.5, 0.5, 0.5, 0.46)
            frame = cinema_grade(bg, vig_mask, grain_strength=3.0, seed=int(gt * FPS), tint=(0.98, 0.96, 1.06))
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            draw_particles(ov, particles, gt, 0.85)
            # Centered smaller Shameer halo + Flag badge
            pw, ph = shameer_halo_sm.size
            ov.alpha_composite(shameer_halo_sm, (W // 2 - pw // 2, 340 + int(y_lift * 0.4)))
            ov.alpha_composite(flag_badge, (W // 2 - flag_badge.width // 2, 955 + int(y_lift * 0.5)))

            d = ImageDraw.Draw(ov)
            draw_tracked_text(d, "WHAT IF...", W // 2, 1085 + y_lift, FONT_SANS_MD, CYAN, tracking=14, alpha=t_in)
            draw_tracked_text(d, "SHAMEERVERSE", W // 2, 1148 + y_lift, FONT_LUX_XL, GOLD_BRIGHT, tracking=8, alpha=t_in)
            draw_gold_rule(d, W // 2, 1278 + y_lift, int(210 * t_in), alpha=t_in)
            draw_tracked_text(d, "WHOSE WORLD NEXT?", W // 2, 1340 + y_lift, FONT_SANS_LG, WHITE, tracking=6, alpha=t_in)
            draw_tracked_text(d, "COMMENT BELOW", W // 2, 1418 + y_lift, FONT_SANS_SM, GOLD_BRIGHT, tracking=12, alpha=t_in)

            # Final smooth fade to black on the last 0.45s
            res = Image.alpha_composite(frame.convert("RGBA"), ov).convert("RGB")
            fade = 1.0 - smooth_step(dur - 0.45, dur, lt)
            if fade < 1.0:
                res = ImageEnhance.Brightness(res).enhance(fade)
            return res

    # FFmpeg pipe (ultra-low RAM, crisp H.264 1080x1920 yuv420p)
    print(f"[3/4] Encoding {TOTAL_FRAMES} frames @ {FPS}fps ({W}x{H}) -> {OUT_MP4}")
    cmd = [
        "ffmpeg", "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-s", f"{W}x{H}",
        "-pix_fmt", "rgb24",
        "-r", str(FPS),
        "-i", "-",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        OUT_MP4,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)

    # Save 1 crisp mid-scene snapshot per scene for visual verification
    snap_times = {
        "hook": 1.8,
        "sovereign": 5.5,
        "flag": 9.4,
        "currency": 13.5,
        "penthouse": 17.5,
        "zcloud": 21.5,
        "jet": 25.0,
        "outro": 28.1,
    }
    saved_snaps = set()

    for fi in range(TOTAL_FRAMES):
        gt = fi / FPS
        # Find active scene
        active_idx = 0
        for idx, (_, s0, s1) in enumerate(scenes):
            if s0 <= gt < s1 or idx == len(scenes) - 1:
                active_idx = idx
                break
        name, s0, s1 = scenes[active_idx]
        frame = render_scene(name, gt - s0, s1 - s0, gt)

        # Smooth crossfade transition into the next scene during the final TRANS seconds
        if active_idx < len(scenes) - 1 and (s1 - gt) < TRANS:
            n_name, n_s0, n_s1 = scenes[active_idx + 1]
            mix = smooth_step(0.0, TRANS, TRANS - (s1 - gt))
            next_frame = render_scene(n_name, max(0.0, gt - n_s0 + TRANS), n_s1 - n_s0, gt)
            frame = Image.blend(frame, next_frame, mix)

        # Snapshot keyframe
        if name not in saved_snaps and gt >= snap_times[name]:
            snap_path = os.path.join(SNAP_DIR, f"{active_idx + 1:02d}_{name}.jpg")
            frame.save(snap_path, quality=92)
            saved_snaps.add(name)

        proc.stdin.write(frame.tobytes())
        if fi % 90 == 0 or fi == TOTAL_FRAMES - 1:
            print(f"   Progress: {fi + 1}/{TOTAL_FRAMES} ({(fi + 1) / TOTAL_FRAMES * 100:.0f}%)")

    proc.stdin.close()
    stderr = proc.stderr.read().decode("utf-8", errors="ignore")
    rc = proc.wait()
    if rc != 0:
        print("FFmpeg ERROR:\n", stderr)
        sys.exit(rc)

    size_mb = os.path.getsize(OUT_MP4) / (1024 * 1024)
    print(f"[4/4] DONE! Saved: {OUT_MP4} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
