"""Diagrams for the master theory book -> figs/<name>.svg (PDF) and figs/<name>.png (Word)."""
import math
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Arc, Circle, Ellipse, Polygon, Rectangle, Wedge
OUT = Path(__file__).resolve().parent / "figs"; OUT.mkdir(exist_ok=True)
INK, NAVY, RED, BLUE, SOFT, SOFT2, GREY = "#1f2430", "#1e2a4a", "#a11d33", "#34568b", "#e9edf5", "#f6e4e7", "#6b7280"
plt.rcParams.update({"font.family": "Segoe UI", "font.size": 9.5, "mathtext.fontset": "dejavusans", "svg.fonttype": "path"})
FIGS = {}


def fig(name, w=3.2, h=2.4, eq=True, axes=False):
    def deco(fn):
        def run():
            f, ax = plt.subplots(figsize=(w, h))
            if eq: ax.set_aspect("equal")
            if not axes: ax.axis("off")
            fn(ax); f.tight_layout(pad=.2)
            f.savefig(OUT / f"{name}.svg", transparent=True); f.savefig(OUT / f"{name}.png", dpi=220, facecolor="white"); plt.close(f)
        FIGS[name] = run
        return fn
    return deco


def line(ax, p, q, c=INK, lw=1.4, ls="-"): ax.plot([p[0], q[0]], [p[1], q[1]], color=c, lw=lw, ls=ls, solid_capstyle="round")
def txt(ax, x, y, s, c=INK, fs=9.5, **k): ax.text(x, y, s, color=c, fontsize=fs, ha=k.pop("ha", "center"), va=k.pop("va", "center"), **k)
def dot(ax, p, l=None, off=(0, 0), c=INK, fs=9.5):
    ax.plot(*p, "o", color=c, ms=3)
    if l: txt(ax, p[0] + off[0], p[1] + off[1], l, c, fs)
def ang(p, q): return math.degrees(math.atan2(q[1] - p[1], q[0] - p[0])) % 360
def arc(ax, at, a1, a2, r=.35, c=RED, l=None, lr=None, fs=9):
    ax.add_patch(Arc(at, 2 * r, 2 * r, theta1=a1, theta2=a2, color=c, lw=1.2))
    if l:
        if a2 < a1: a2 += 360
        m = math.radians((a1 + a2) / 2); rr = lr or r * 1.6; txt(ax, at[0] + rr * math.cos(m), at[1] + rr * math.sin(m), l, c, fs)
def right(ax, at, u, v, s=.16, c=INK):
    a = (at[0] + u[0] * s, at[1] + u[1] * s); b = (a[0] + v[0] * s, a[1] + v[1] * s); d = (at[0] + v[0] * s, at[1] + v[1] * s)
    ax.plot([a[0], b[0], d[0]], [a[1], b[1], d[1]], color=c, lw=1)
def lim(ax, a, b, c, d): ax.set_xlim(a, b); ax.set_ylim(c, d)
def poly(ax, pts, fc="none", ec=INK, lw=1.4): ax.add_patch(Polygon(pts, closed=True, fc=fc, ec=ec, lw=lw))
def on(R, a): return (R * math.cos(math.radians(a)), R * math.sin(math.radians(a)))
def mid(p, q, k=.5): return (p[0] + k * (q[0] - p[0]), p[1] + k * (q[1] - p[1]))


# ── arithmetic ──
@fig("alligation", 3.4, 1.9, False)
def _(ax):
    for x, y, s, c in [(0, 2, "cheaper  $c$", NAVY), (4, 2, "dearer  $d$", NAVY), (2, 1, "mean  $m$", RED), (0, 0, "$d-m$", BLUE), (4, 0, "$m-c$", BLUE)]: txt(ax, x, y, s, c, 10.5)
    for a, b in [((.5, 1.75), (1.45, 1.2)), ((3.5, 1.75), (2.55, 1.2)), ((2.55, .8), (3.5, .25)), ((1.45, .8), (.5, .25))]: ax.annotate("", xy=b, xytext=a, arrowprops=dict(arrowstyle="->", color=GREY, lw=1.2))
    txt(ax, 2, 0, "quantities  :", GREY, 9); lim(ax, -.9, 4.9, -.35, 2.35)


@fig("price_ladder", 4.4, 1.5, False)
def _(ax):
    for x, s, n in [(0, "CP", "cost price"), (3, "SP", "selling price"), (6, "MP", "marked price")]:
        ax.add_patch(Rectangle((x - .62, .1), 1.24, .8, fc=SOFT, ec=NAVY, lw=1.2)); txt(ax, x, .62, s, NAVY, 11, fontweight="bold"); txt(ax, x, .3, n, INK, 7.5)
    ax.annotate("", xy=(2.33, .5), xytext=(.67, .5), arrowprops=dict(arrowstyle="->", color=BLUE, lw=1.4)); ax.annotate("", xy=(3.67, .5), xytext=(5.33, .5), arrowprops=dict(arrowstyle="->", color=RED, lw=1.4))
    txt(ax, 1.5, .78, r"$\times\,(1+\frac{p}{100})$", BLUE, 9); txt(ax, 4.5, .78, r"$\times\,(1-\frac{d}{100})$", RED, 9); txt(ax, 1.5, .25, "profit on CP", BLUE, 7.5); txt(ax, 4.5, .25, "discount on MP", RED, 7.5)
    ax.annotate("", xy=(5.9, 1.0), xytext=(.1, 1.0), arrowprops=dict(arrowstyle="->", color=GREY, lw=1.1, connectionstyle="arc3,rad=-0.12")); txt(ax, 3, 1.52, "mark-up on CP", GREY, 8); lim(ax, -.75, 6.75, 0, 1.7)


@fig("boats", 3.6, 1.35, False)
def _(ax):
    ax.annotate("", xy=(3.2, .95), xytext=(.2, .95), arrowprops=dict(arrowstyle="->", color=BLUE, lw=1.6)); txt(ax, 1.7, 1.13, "downstream   $D = x + y$", BLUE)
    ax.annotate("", xy=(.2, .35), xytext=(3.2, .35), arrowprops=dict(arrowstyle="->", color=RED, lw=1.6)); txt(ax, 1.7, .53, "upstream   $U = x - y$", RED)
    for x in (.5, 1.5, 2.5): ax.annotate("", xy=(x + .4, .08), xytext=(x, .08), arrowprops=dict(arrowstyle="->", color=GREY, lw=.9))
    txt(ax, 3.2, .08, "stream", GREY, 8); lim(ax, 0, 3.6, -.05, 1.3)


# ── algebra ──
@fig("square_identity", 2.5, 2.2)
def _(ax):
    a, b = 1.5, .7
    for x, y, w, h, f, s in [(0, b, a, a, SOFT, "$a^2$"), (a, b, b, a, SOFT2, "$ab$"), (0, 0, a, b, SOFT2, "$ab$"), (a, 0, b, b, SOFT, "$b^2$")]: ax.add_patch(Rectangle((x, y), w, h, fc=f, ec=NAVY, lw=1.2)); txt(ax, x + w / 2, y + h / 2, s, INK, 11)
    txt(ax, a / 2, a + b + .14, "$a$"); txt(ax, a + b / 2, a + b + .14, "$b$"); txt(ax, -.14, b + a / 2, "$a$"); txt(ax, -.14, b / 2, "$b$"); lim(ax, -.3, 2.3, -.08, 2.45)


@fig("lines_three_cases", 5.0, 1.5)
def _(ax):
    for k, (s, n) in enumerate([("cross", "one solution"), ("parallel", "no solution"), ("same line", "infinitely many")]):
        x = k * 2.5; line(ax, (x, 0), (x + 1.7, 0), GREY, .8); line(ax, (x, 0), (x, 1.4), GREY, .8)
        if k == 0: line(ax, (x + .1, .2), (x + 1.5, 1.3), BLUE); line(ax, (x + .1, 1.2), (x + 1.5, .2), RED); dot(ax, (x + .76, .72))
        elif k == 1: line(ax, (x + .1, .5), (x + 1.3, 1.4), BLUE); line(ax, (x + .35, .15), (x + 1.55, 1.05), RED)
        else: line(ax, (x + .15, .25), (x + 1.5, 1.25), BLUE, 3); line(ax, (x + .15, .25), (x + 1.5, 1.25), RED, 1.2, "--")
        txt(ax, x + .85, -.2, f"{s}: {n}", INK, 8.5)
    lim(ax, -.35, 7.1, -.4, 1.5)


# ── geometry ──
@fig("parallel_lines", 3.4, 2.1)
def _(ax):
    line(ax, (0, 0), (3.6, 0)); line(ax, (0, 1.2), (3.6, 1.2)); a, b = (.9, -.6), (2.7, 1.8); line(ax, a, b, BLUE); t = ang(a, b); P, R = (1.35, 0), (2.25, 1.2)
    for p in (P, R):
        for q, l, c in [(0, "$a$", RED), (180, "$a$", RED)]: arc(ax, p, q, q + t, .26, c, l, .46)
        for q in (t, 180 + t): arc(ax, p, q, q + 180 - t, .2, BLUE, "$b$", .38)
    txt(ax, 3.35, .6, "$a+b=180°$", NAVY, 9); lim(ax, -.05, 4.0, -.65, 1.85)


@fig("bpt", 3.0, 2.2)
def _(ax):
    A, B, C_ = (.2, 2.1), (-1.5, 0), (1.9, 0); D, E = mid(A, B, .45), mid(A, C_, .45); poly(ax, [A, B, C_]); poly(ax, [A, D, E], SOFT, NAVY)
    line(ax, D, E, RED)
    for p, l, o in [(A, "A", (0, .17)), (B, "B", (-.16, -.08)), (C_, "C", (.16, -.08)), (D, "D", (-.18, .06)), (E, "E", (.18, .06))]: dot(ax, p, l, o)
    lim(ax, -1.8, 2.2, -.25, 2.4)


@fig("angle_bisector", 3.2, 2.1)
def _(ax):
    A, B, C_ = (0, 1.9), (-1.6, 0), (2.1, 0); poly(ax, [A, B, C_]); ab, ac = math.dist(A, B), math.dist(A, C_); D = (B[0] + (C_[0] - B[0]) * ab / (ab + ac), 0); line(ax, A, D, RED)
    arc(ax, A, ang(A, B), ang(A, D), .42, BLUE); arc(ax, A, ang(A, D), ang(A, C_), .5, BLUE)
    for p, l, o in [(A, "A", (0, .17)), (B, "B", (-.15, -.08)), (C_, "C", (.15, -.08)), (D, "D", (0, -.18))]: dot(ax, p, l, o)
    txt(ax, -1.0, 1.05, "$c$"); txt(ax, 1.3, 1.05, "$b$"); lim(ax, -1.95, 2.45, -.35, 2.2)


@fig("four_centres", 6.6, 2.0)
def _(ax):
    A, B, C_ = (.75, 1.6), (0, 0), (2.0, 0); a, b, c = math.dist(B, C_), math.dist(A, C_), math.dist(A, B)
    def foot(p, q, r): k = ((p[0] - q[0]) * (r[0] - q[0]) + (p[1] - q[1]) * (r[1] - q[1])) / math.dist(q, r) ** 2; return mid(q, r, k)
    G = ((A[0] + B[0] + C_[0]) / 3, (A[1] + B[1] + C_[1]) / 3); I = tuple((a * A[i] + b * B[i] + c * C_[i]) / (a + b + c) for i in (0, 1))
    oy = (A[0] ** 2 - 2 * A[0] + A[1] ** 2) / (2 * A[1]); O = (1.0, oy); H_ = (A[0], (2 - A[0]) * A[0] / A[1])
    r = 2 * abs(.5 * a * A[1]) / (a + b + c)
    for k, (n, P, sub) in enumerate([("G", G, "medians"), ("I", I, "angle bisectors"), ("O", O, "perp. bisectors"), ("H", H_, "altitudes")]):
        s = lambda p: (p[0] + 2.75 * k, p[1]); poly(ax, [s(A), s(B), s(C_)])
        for p, q, z in [(A, B, C_), (B, C_, A), (C_, A, B)]:
            if n == "G": line(ax, s(p), s(mid(q, z)), RED, 1)
            if n == "I": d = foot(I, q, z); w1, w2 = math.dist(p, q), math.dist(p, z); line(ax, s(p), s(mid(q, z, w1 / (w1 + w2))), RED, 1)
            if n == "O": m = mid(q, z); line(ax, s(m), s(O), RED, 1); line(ax, s(p), s(O), GREY, .8, ":")
            if n == "H": line(ax, s(p), s(foot(p, q, z)), RED, 1)
        if n == "I": ax.add_patch(Circle(s(I), r, fill=False, ec=BLUE, lw=.9))
        if n == "O": ax.add_patch(Circle(s(O), math.dist(O, B), fill=False, ec=BLUE, lw=.9))
        dot(ax, s(P)); txt(ax, *s((P[0] + .17, P[1] + .13)), n, NAVY, 9.5); txt(ax, 1 + 2.75 * k, -.82, sub, INK, 9)
    lim(ax, -.3, 10.6, -1.0, 1.85)


@fig("chord_distance", 2.6, 2.2)
def _(ax):
    R = 1.5; ax.add_patch(Circle((0, 0), R, fill=False, ec=INK, lw=1.4)); y = -.85; h = math.sqrt(R * R - y * y); A, B, M = (-h, y), (h, y), (0, y)
    line(ax, A, B, NAVY); line(ax, (0, 0), M, RED); line(ax, (0, 0), B, BLUE); right(ax, M, (1, 0), (0, 1))
    dot(ax, (0, 0), "O", (-.16, .1)); dot(ax, A, "A", (-.16, -.1)); dot(ax, B, "B", (.17, -.1)); dot(ax, M, "M", (0, -.2)); txt(ax, -.15, -.45, "$d$", RED); txt(ax, .72, -.28, "$r$", BLUE); lim(ax, -1.75, 1.75, -1.6, 1.6)


@fig("centre_angle", 2.5, 2.4)
def _(ax):
    R = 1.6; ax.add_patch(Circle((0, 0), R, fill=False, ec=INK, lw=1.4)); A, B, C_ = on(R, 205), on(R, 335), on(R, 100); O = (0, 0)
    for p, q in [(O, A), (O, B), (C_, A), (C_, B)]: line(ax, p, q)
    dot(ax, O, "O", (.12, .2)); dot(ax, A, "A", (-.17, -.1)); dot(ax, B, "B", (.17, -.1)); dot(ax, C_, "C", (0, .18)); arc(ax, O, 205, 335, .3, RED, r"$2\theta$", .55); arc(ax, C_, ang(C_, A), ang(C_, B), .35, BLUE, r"$\theta$", .6); lim(ax, -1.9, 1.9, -1.7, 1.95)


@fig("cyclic_quad", 2.5, 2.4)
def _(ax):
    R = 1.6; P = [on(R, a) for a in (120, 200, 300, 30)]; ax.add_patch(Circle((0, 0), R, fill=False, ec=INK, lw=1.4)); poly(ax, P, SOFT, NAVY)
    for p, l, o in zip(P, "ABCD", [(-.12, .17), (-.2, 0), (.05, -.2), (.2, .08)]): dot(ax, p, l, o)
    txt(ax, 0, 0, "A + C = 180°\nB + D = 180°", RED, 9); lim(ax, -1.95, 1.95, -1.9, 1.75)


@fig("tangent_secant", 3.4, 2.0)
def _(ax):
    P = (3.2, 0); ax.add_patch(Circle((0, 0), 1, fill=False, ec=INK, lw=1.4)); t = math.degrees(math.acos(1 / 3.2)); T = on(1, t); m = .19
    a, b, c = 1 + m * m, -2 * m * m * 3.2, (m * 3.2) ** 2 - 1; q = math.sqrt(b * b - 4 * a * c); X = [((-b + s * q) / (2 * a)) for s in (1, -1)]; A, B = [(x, m * (x - 3.2)) for x in X]
    line(ax, P, T, BLUE); line(ax, P, B, RED); line(ax, (0, 0), T, GREY, 1, "--"); u = on(1, t + 180); right(ax, T, (u[0], u[1]), ((P[0] - T[0]) / math.dist(P, T), (P[1] - T[1]) / math.dist(P, T)), .13)
    dot(ax, (0, 0), "O", (-.16, .08)); dot(ax, T, "T", (.02, .18)); dot(ax, P, "P", (.17, 0)); dot(ax, A, "A", (.14, -.16)); dot(ax, B, "B", (-.16, -.08)); lim(ax, -1.25, 3.5, -1.1, 1.25)


@fig("common_tangents", 3.8, 1.9)
def _(ax):
    d, R, r = 3.1, 1, .6
    for x, k in [(0, R), (d, r)]: ax.add_patch(Circle((x, 0), k, fill=False, ec=INK, lw=1.4))
    p = math.asin((R - r) / d); n = (math.sin(p), math.cos(p)); line(ax, (R * n[0], R * n[1]), (d + r * n[0], r * n[1]), BLUE)
    p = math.asin((R + r) / d); n = (math.sin(p), -math.cos(p)); line(ax, (R * n[0], R * n[1]), (d - r * n[0], -r * n[1]), RED)
    line(ax, (0, 0), (d, 0), GREY, 1, "--"); dot(ax, (0, 0), "$O_1$", (-.05, -.2)); dot(ax, (d, 0), "$O_2$", (.1, -.2)); txt(ax, 1.75, 1.05, "direct", BLUE, 9); txt(ax, 1.55, -.72, "transverse", RED, 9); lim(ax, -1.1, 3.85, -1.1, 1.25)


# ── coordinates ──
@fig("slope_line", 2.9, 2.0)
def _(ax):
    for q in ((3.2, 0), (0, 2.2)): ax.annotate("", xy=q, xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=GREY, lw=1))
    A, B = (.6, .5), (2.5, 1.8); line(ax, mid(A, B, -.2), mid(A, B, 1.2), NAVY); line(ax, A, (2.5, .5), BLUE); line(ax, (2.5, .5), B, RED); dot(ax, A, "$(x_1,y_1)$", (-.02, .3), fs=8.5); dot(ax, B, "$(x_2,y_2)$", (-.55, .14), fs=8.5)
    txt(ax, 1.55, .32, "run  $x_2-x_1$", BLUE, 8.5); txt(ax, 2.6, 1.05, "rise\n$y_2-y_1$", RED, 8.5, ha="left"); lim(ax, -.15, 3.5, -.12, 2.3)


# ── mensuration ──
@fig("sector_segment", 4.4, 1.9)
def _(ax):
    for k in (0, 3.4):
        ax.add_patch(Circle((k, 0), 1.3, fill=False, ec=GREY, lw=.9, ls="--")); A, B = on(1.3, 30), on(1.3, 130); A, B = (A[0] + k, A[1]), (B[0] + k, B[1])
        if not k: ax.add_patch(Wedge((0, 0), 1.3, 30, 130, fc=SOFT, ec=NAVY, lw=1.4)); arc(ax, (0, 0), 30, 130, .28, RED, r"$\theta$", .5); txt(ax, .78, .22, "$r$"); txt(ax, .1, -.45, "sector", NAVY)
        else:
            pts = [(k + 1.3 * math.cos(math.radians(t)), 1.3 * math.sin(math.radians(t))) for t in range(30, 131, 2)]; poly(ax, pts, SOFT2, RED); line(ax, (k, 0), A, GREY, 1); line(ax, (k, 0), B, GREY, 1); txt(ax, k + .1, -.45, "segment", RED)
        dot(ax, (k, 0), "O", (0, -.17))
    lim(ax, -1.45, 4.85, -1.4, 1.4)


def base(ax, x, rx, ry, y=0):
    ax.add_patch(Arc((x, y), 2 * rx, 2 * ry, theta1=180, theta2=360, color=INK, lw=1.4)); ax.add_patch(Arc((x, y), 2 * rx, 2 * ry, theta1=0, theta2=180, color=INK, lw=.9, ls="--"))


@fig("solids_all", 6.8, 1.9)
def _(ax):
    s, k = 1.15, .4  # cuboid
    poly(ax, [(-.7, 0), (.5, 0), (.5, s), (-.7, s)]); poly(ax, [(.5, 0), (.5 + k, k * .7), (.5 + k, s + k * .7), (.5, s)]); poly(ax, [(-.7, s), (.5, s), (.5 + k, s + k * .7), (-.7 + k, s + k * .7)])
    txt(ax, -.1, -.17, "$l$", RED); txt(ax, .82, .05, "$b$", RED); txt(ax, -.85, .55, "$h$", RED); txt(ax, .05, -.55, "Cuboid")
    x = 2.3; ax.add_patch(Ellipse((x, 1.4), 1.2, .3, fill=False, ec=INK, lw=1.4)); base(ax, x, .6, .15); line(ax, (x - .6, 0), (x - .6, 1.4)); line(ax, (x + .6, 0), (x + .6, 1.4)); line(ax, (x, 0), (x + .6, 0), RED, 1); txt(ax, x + .3, .11, "$r$", RED); txt(ax, x - .76, .7, "$h$", RED); txt(ax, x, -.55, "Cylinder")
    x = 4.2; base(ax, x, .6, .15); line(ax, (x - .6, 0), (x, 1.55)); line(ax, (x + .6, 0), (x, 1.55)); line(ax, (x, 0), (x, 1.55), RED, 1, "--"); line(ax, (x, 0), (x + .6, 0), RED, 1); txt(ax, x + .47, .85, "$l$", RED); txt(ax, x - .13, .6, "$h$", RED); txt(ax, x + .28, .11, "$r$", RED); txt(ax, x, -.55, "Cone")
    x = 6.1; base(ax, x, .7, .17); ax.add_patch(Ellipse((x, 1.3), .7, .18, fill=False, ec=INK, lw=1.4)); line(ax, (x - .7, 0), (x - .35, 1.3)); line(ax, (x + .7, 0), (x + .35, 1.3)); line(ax, (x, 0), (x, 1.3), RED, 1, "--"); line(ax, (x, 0), (x + .7, 0), RED, 1); line(ax, (x, 1.3), (x + .35, 1.3), RED, 1); txt(ax, x + .66, .75, "$l$", RED); txt(ax, x - .13, .6, "$h$", RED); txt(ax, x + .17, 1.52, "$r$", RED); txt(ax, x + .35, .11, "$R$", RED); txt(ax, x, -.55, "Frustum")
    x = 8.0; ax.add_patch(Circle((x, .72), .72, fill=False, ec=INK, lw=1.4)); base(ax, x, .72, .17, .72); line(ax, (x, .72), (x + .72, .72), RED, 1); txt(ax, x + .36, .84, "$r$", RED); txt(ax, x, -.55, "Sphere")
    lim(ax, -1.05, 8.85, -.72, 1.75)


@fig("pyramid", 2.9, 2.2)
def _(ax):
    A, B, C_, D, V = (0, 0), (1.9, 0), (2.6, .75), (.7, .75), (1.3, 2.4); O = (1.3, .375); M = mid(A, B)
    for p, q in [(A, B), (B, C_), (V, A), (V, B), (V, C_)]: line(ax, p, q)
    for p, q in [(A, D), (D, C_), (V, D)]: line(ax, p, q, GREY, .9, "--")
    line(ax, V, O, RED, 1.2); line(ax, V, M, BLUE, 1.2); line(ax, O, M, GREY, 1); txt(ax, 1.43, 1.0, "$h$", RED); txt(ax, .98, .85, "$l$", BLUE); txt(ax, 2.13, 1.65, "$e$", NAVY); txt(ax, .95, -.17, "$a$"); lim(ax, -.15, 2.8, -.35, 2.5)


# ── trigonometry ──
@fig("right_triangle", 2.8, 1.9)
def _(ax):
    A, B, C_ = (0, 0), (2.4, 0), (2.4, 1.5); poly(ax, [A, B, C_], SOFT, NAVY); right(ax, B, (-1, 0), (0, 1)); arc(ax, A, 0, ang(A, C_), .5, RED, r"$\theta$", .72); txt(ax, 1.2, -.18, "base  $B$"); txt(ax, 2.5, .75, "perpendicular  $P$", ha="left", fs=8.5); txt(ax, 1.05, .93, "hypotenuse  $H$", rotation=32, fs=8.5); lim(ax, -.1, 3.95, -.35, 1.65)


@fig("quadrants", 2.4, 2.0)
def _(ax):
    line(ax, (-1.6, 0), (1.6, 0), GREY, 1); line(ax, (0, -1.3), (0, 1.3), GREY, 1)
    for x, y, s, t in [(.8, .65, "All", "0°–90°"), (-.8, .65, "Sin", "90°–180°"), (-.8, -.65, "Tan", "180°–270°"), (.8, -.65, "Cos", "270°–360°")]: txt(ax, x, y + .12, s, RED, 12, fontweight="bold"); txt(ax, x, y - .22, t, INK, 8)
    lim(ax, -1.65, 1.65, -1.35, 1.35)


@fig("elevation_depression", 3.3, 1.9)
def _(ax):
    T, A, F = (2.8, 1.6), (0, 0), (2.8, 0); line(ax, (-.2, 0), (3.1, 0)); line(ax, F, T, NAVY, 2.4); line(ax, (.4, 1.6), T, GREY, 1, "--"); line(ax, A, T, BLUE); a = ang(A, T)
    arc(ax, A, 0, a, .55, RED, r"$\theta$", .75); arc(ax, T, 180, 180 + a, .55, RED, r"$\theta$", .75); txt(ax, 1.3, .2, "elevation", INK, 8.5); txt(ax, 1.55, 1.38, "depression", INK, 8.5); right(ax, F, (-1, 0), (0, 1)); lim(ax, -.3, 3.2, -.15, 1.8)


@fig("heights_two_angles", 3.6, 2.0)
def _(ax):
    T, F, A, B = (3, 1.73), (3, 0), (0, 0), (2, 0); line(ax, (-.2, 0), (3.4, 0)); line(ax, F, T, NAVY, 2.4); line(ax, A, T, BLUE); line(ax, B, T, RED)
    arc(ax, A, 0, ang(A, T), .55, BLUE, r"$\alpha$", .8); arc(ax, B, 0, ang(B, T), .3, RED, r"$\beta$", .5); right(ax, F, (-1, 0), (0, 1)); txt(ax, 3.17, .85, "$h$"); ax.annotate("", xy=(2, -.18), xytext=(0, -.18), arrowprops=dict(arrowstyle="<->", color=GREY, lw=1)); txt(ax, 1, -.34, "$d$"); lim(ax, -.3, 3.5, -.5, 1.9)


# ── charts redrawn from the questions ──
def clean(ax, ylab=None):
    for s in ("top", "right"): ax.spines[s].set_visible(False)
    for s in ("left", "bottom"): ax.spines[s].set_color(GREY)
    ax.tick_params(length=0, labelsize=8.5, colors=INK); ax.set_axisbelow(True); ax.grid(axis="y", color="#e2e5ec", lw=.7)
    if ylab: ax.set_ylabel(ylab, fontsize=8.5, color=INK)


def bars(ax, x, y, w=.6, c=NAVY, lab=None):
    b = ax.bar(x, y, w, color=c, label=lab)
    for i, v in zip(x, y): ax.text(i, v, f"{v}", ha="center", va="bottom", fontsize=8.5, color=INK)
    return b


def hist(name, edges, y, xl):
    @fig(name, 3.5, 2.3, False, True)
    def _(ax):
        w = edges[1] - edges[0]; ax.bar(edges[:-1], y, w, align="edge", color="#8fa3c7", edgecolor="white", lw=1); clean(ax, "Number of students")
        for e, v in zip(edges, y): ax.text(e + w / 2, v, str(v), ha="center", va="bottom", fontsize=8.5)
        ax.set_xticks(edges); ax.set_xlabel(xl, fontsize=8.5)
hist("hist_marks30", [0, 5, 10, 15, 20, 25, 30], [2, 8, 7, 8, 10, 5], "Marks (out of 30)")
hist("hist_marks200", list(range(20, 201, 20)), [10, 18, 32, 45, 60, 75, 55, 40, 15], "Marks (out of 200)")


@fig("di_fdi", 3.4, 2.3, False, True)
def _(ax):
    y = [45, 60, 70, 50, 65, 90]; bars(ax, range(6), y); clean(ax, "Investment (million $)"); ax.set_xticks(range(6), range(2014, 2020))


@fig("di_receipts", 3.4, 2.3, False, True)
def _(ax):
    r, e = [54, 64, 80, 82, 93], [51, 60, 75, 80, 87]; bars(ax, [i - .2 for i in range(5)], r, .37, NAVY, "Receipts"); bars(ax, [i + .2 for i in range(5)], e, .37, "#c9808d", "Expenditure"); clean(ax, "₹ lakh"); ax.set_xticks(range(5), range(2016, 2021)); ax.set_ylim(0, 118); ax.legend(fontsize=8, frameon=False, ncol=2, loc="upper left")


def pie(name, labs, vals, unit):
    @fig(name, 3.2, 2.4)
    def _(ax):
        cols = ["#1e2a4a", "#8fa3c7", "#a11d33", "#dfe5f0", "#5f7db0", "#e3b7bf"]; a = 90
        for l, v, c in zip(labs, vals, cols):
            s = 360 * v / sum(vals); ax.add_patch(Wedge((0, 0), 1, a - s, a, fc=c, ec="white", lw=1.5)); m = math.radians(a - s / 2); a -= s
            txt(ax, .66 * math.cos(m), .66 * math.sin(m), f"{v}{unit}", "white" if c in ("#1e2a4a", "#a11d33", "#5f7db0") else INK, 8.5)
            ax.text(1.09 * math.cos(m), 1.09 * math.sin(m), l, fontsize=8.5, va="center", ha="left" if math.cos(m) > .05 else "right" if math.cos(m) < -.05 else "center")
        lim(ax, -1.95, 1.95, -1.2, 1.2)
pie("di_steel", ["Rajasthan", "Gujarat", "Delhi", "Kerala", "Tamil Nadu"], [240, 180, 160, 200, 220], "")
pie("di_expense", ["Rent", "Children's\neducation", "Food", "Transport", "Saving", "Misc."], [60, 70, 65, 50, 40, 75], "°")


@fig("di_export", 3.6, 2.2, False, True)
def _(ax):
    x, y = list(range(2010, 2016)), [.9, 1.2, .7, 2.4, 3.5, 2.4]; ax.axhline(1, color=RED, lw=1, ls="--"); ax.plot(x, y, "o-", color=NAVY, lw=1.6, ms=4); clean(ax, "Exports ÷ imports"); ax.set_ylim(0, 4.1); ax.text(2015.35, 1.08, "ratio 1", color=RED, fontsize=8, ha="right")
    for a, b in zip(x, y): ax.text(a, b + (.15 if b > 1 else -.38), f"{b}", ha="center", fontsize=8.5)


if __name__ == "__main__":
    for r in FIGS.values(): r()
    print(len(FIGS), "figures")
    from PIL import Image, ImageDraw
    W, H = 520, 400; n = len(FIGS); sh = Image.new("RGB", (W * 5, H * math.ceil(n / 5)), "white")
    for i, k in enumerate(FIGS):
        im = Image.open(OUT / f"{k}.png").convert("RGB"); im.thumbnail((W - 20, H - 40)); sh.paste(im, (i % 5 * W + 10, i // 5 * H + 25)); ImageDraw.Draw(sh).text((i % 5 * W + 8, i // 5 * H + 5), k, fill="red")
    sh.save(OUT.parent.parent / "_out" / "figsheet.png")
