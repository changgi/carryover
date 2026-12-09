#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Carryover 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
OK = (28, 92, 70)
AMBER = (125, 98, 8)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


# 회차 4개 — 점 세 개는 완료·진행, 마지막 하나는 주홍(넘어감)
DOTS = [(14, 32), (30, 26), (46, 34), (50, 20)]


def icons() -> None:
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Carryover">\n'
        '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
        '<path d="M14 40 L30 33 L46 39" stroke="#f6f3e9" stroke-width="3" fill="none" stroke-linecap="round"/>\n'
        '<circle cx="14" cy="40" r="5" fill="#f6f3e9"/>\n'
        '<circle cx="30" cy="33" r="5" fill="#1c5c46"/>\n'
        '<circle cx="46" cy="39" r="5" fill="#f6f3e9"/>\n'
        '<path d="M46 39 L52 24" stroke="#c45c3a" stroke-width="3" stroke-linecap="round"/>\n'
        '<circle cx="52" cy="22" r="5" fill="#c45c3a"/>\n'
        "</svg>\n"
    )
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        s = size / 64
        pts = [(14, 40), (30, 33), (46, 39)]
        d.line([(pts[0][0] * s, pts[0][1] * s), (pts[1][0] * s, pts[1][1] * s), (pts[2][0] * s, pts[2][1] * s)],
               fill=(246, 243, 233), width=max(2, int(3 * s)), joint="curve")
        for (x, y), c in zip(pts, [(246, 243, 233), OK, (246, 243, 233)]):
            r = 5 * s
            d.ellipse([x * s - r, y * s - r, x * s + r, y * s + r], fill=c)
        d.line([(46 * s, 39 * s), (52 * s, 24 * s)], fill=(196, 92, 58), width=max(2, int(3 * s)))
        r = 5 * s
        d.ellipse([52 * s - r, 22 * s - r, 52 * s + r, 22 * s + r], fill=(196, 92, 58))
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.line([(76, 92), (90, 82), (104, 90)], fill=(246, 243, 233), width=3, joint="curve")
    for (x, y), c in zip([(76, 92), (90, 82), (104, 90)], [(246, 243, 233), OK, (246, 243, 233)]):
        d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=c)
    d.line([(104, 90), (109, 76)], fill=(196, 92, 58), width=3)
    d.ellipse([106, 70, 114, 78], fill=(196, 92, 58))
    d.text((136, 58), "Carryover", font=serif_b(40), fill=INK)
    d.text((138, 104), "회의 결정 이행 점검 · decision follow-up", font=sans(19), fill=MUT)

    d.text((64, 168), "결정은 다음 회의로", font=serif_b(58), fill=INK)
    d.text((64, 240), "이어졌나", font=serif_b(58), fill=INK)
    d.text((64, 330), "기한 지난 안건 · 담당 없는 결정 · 결정 없는 안건 ·", font=sans(24), fill=INK2)
    d.text((64, 368), "세 회의 이상 이월을 세어 다음 회의 안건을 만듭니다.", font=sans(24), fill=INK2)

    d.rounded_rectangle([788, 140, 1136, 486], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((820, 166), "표본 · 한빛시 교육협의회", font=sans_b(19), fill=INK)
    d.rounded_rectangle([820, 204, 892, 280], radius=12, fill=(248, 231, 224), outline=(161, 63, 38), width=2)
    d.text((842, 222), "F", font=serif_b(40), fill=SIGNAL)
    d.text((912, 212), "54.2", font=serif_b(54), fill=NAVY)
    d.text((1040, 242), "/ 100", font=mono(22), fill=FAINT)
    rows = [("기한이 지난 안건", "6", SIGNAL), ("세 회의 이상 이월", "4", AMBER), ("완료", "6", OK)]
    y = 312
    for k, v, c in rows:
        d.text((820, y), k, font=sans(20), fill=INK2)
        d.text((1064, y), v, font=sans_b(20), fill=c)
        d.line([820, y + 34, 1104, y + 34], fill=RULE, width=1)
        y += 48
    d.text((64, 536), "changgi.github.io/carryover · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
