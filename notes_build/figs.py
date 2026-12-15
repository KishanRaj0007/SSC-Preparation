"""Vector diagrams for the notes (matplotlib). Writes figs/<name>.svg (PDF build) and figs/<name>.png (Word build).
Run: notes_build\\.venv\\Scripts\\python.exe notes_build\\figs.py
"""
from __future__ import annotations

import math
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib.patches import Arc, Circle, Ellipse, Polygon, Wedge  # noqa: E402

OUT = Path(__file__).resolve().parent / "figs"
OUT.mkdir(exist_ok=True)
INK, ACC, ACC2, SOFT = "#1f2937", "#6d28d9", "#b91c1c", "#ede9fe"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 10, "mathtext.fontset": "dejavusans", "svg.fonttype": "path"})
FIGS: dict[str, callable] = {}


def fig(name: str, w: float = 3.2, h: float = 2.6):
    def deco(fn):
        def run():
            f, ax = plt.subplots(figsize=(w, h))
            ax.set_aspect("equal")
            ax.axis("off")
            fn(ax)
            f.tight_layout(pad=0.15)
            f.savefig(OUT / f"{name}.svg", transparent=True)
            f.savefig(OUT / f"{name}.png", dpi=220, transparent=False, facecolor="white")
            plt.close(f)
        FIGS[name] = run
        return fn
    return deco


def line(ax, p, q, c=INK, lw=1.4, ls="-"):
    ax.plot([p[0], q[0]], [p[1], q[1]], color=c, lw=lw, ls=ls, solid_capstyle="round")


def dot(ax, p, label=None, off=(0.0, 0.0), c=INK, size=3.2, fs=10):
    ax.plot(*p, "o", color=c, ms=size)
    if label:
        ax.text(p[0] + off[0], p[1] + off[1], label, ha="center", va="center", fontsize=fs, color=c)


def angle_mark(ax, at, a1, a2, r=0.35, c=ACC, label=None, lr=None):
    """Arc at point `at` from direction a1 to a2 (degrees, counter-clockwise)."""
    ax.add_patch(Arc(at, 2 * r, 2 * r, theta1=a1, theta2=a2, color=c, lw=1.2))
    if label:
        m = math.radians((a1 + a2) / 2)
        rr = lr or r * 1.6
        ax.text(at[0] + rr * math.cos(m), at[1] + rr * math.sin(m), label, ha="center", va="center", fontsize=9, color=c)


def ang(p, q):
    return math.degrees(math.atan2(q[1] - p[1], q[0] - p[0])) % 360


def right_mark(ax, at, d1, d2, s=0.18, c=INK):
    """Small square at `at` between unit directions d1, d2."""
    p1 = (at[0] + d1[0] * s, at[1] + d1[1] * s)
    p2 = (p1[0] + d2[0] * s, p1[1] + d2[1] * s)
    p3 = (at[0] + d2[0] * s, at[1] + d2[1] * s)
    ax.plot([p1[0], p2[0], p3[0]], [p1[1], p2[1], p3[1]], color=c, lw=1)


# ── Geometry ────────────────────────────────────────────────────────────────
@fig("centre_angle", 2.6, 2.5)
def _(ax):
    O = (0, 0); R = 1.6
    ax.add_patch(Circle(O, R, fill=False, color=INK, lw=1.4))
    A = (R * math.cos(math.radians(205)), R * math.sin(math.radians(205)))
    B = (R * math.cos(math.radians(335)), R * math.sin(math.radians(335)))
    C = (R * math.cos(math.radians(100)), R * math.sin(math.radians(100)))
    for p, q in [(O, A), (O, B), (C, A), (C, B)]:
        line(ax, p, q)
    dot(ax, O, "O", (0.12, 0.18)); dot(ax, A, "A", (-0.15, -0.12)); dot(ax, B, "B", (0.15, -0.12)); dot(ax, C, "C", (0, 0.18))
    angle_mark(ax, O, 205, 335, 0.3, ACC, r"$2\theta$", 0.55)
    angle_mark(ax, C, ang(C, A), ang(C, B), 0.32, ACC2, r"$\theta$", 0.55)
    ax.set_xlim(-1.9, 1.9); ax.set_ylim(-1.9, 1.95)


@fig("cyclic_quad", 2.6, 2.5)
def _(ax):
    R = 1.6
    pts = [(R * math.cos(math.radians(a)), R * math.sin(math.radians(a))) for a in (120, 200, 300, 30)]
    ax.add_patch(Circle((0, 0), R, fill=False, color=INK, lw=1.4))
    ax.add_patch(Polygon(pts, closed=True, fill=True, fc=SOFT, ec=INK, lw=1.4))
    for p, l, o in zip(pts, "ABCD", [(-0.12, 0.17), (-0.2, 0), (0.05, -0.2), (0.2, 0.08)]):
        dot(ax, p, l, o)
    ax.text(0, -0.05, "∠A + ∠C = 180°\n∠B + ∠D = 180°", ha="center", va="center", fontsize=8.5, color=ACC)
    ax.set_xlim(-1.9, 1.9); ax.set_ylim(-1.9, 1.9)


@fig("tangent_secant", 3.4, 2.3)
def _(ax):
    O = (0, 0); R = 1.0; P = (3.2, 0)
    ax.add_patch(Circle(O, R, fill=False, color=INK, lw=1.4))
    d = math.dist(O, P); t = math.acos(R / d)
    T = (R * math.cos(t), R * math.sin(t))
    line(ax, P, T, ACC)
    # secant through the circle at a slight angle
    A_ang = math.radians(-160); B_ang = math.radians(-35)
    A = (R * math.cos(A_ang), R * math.sin(A_ang)); B = (R * math.cos(B_ang), R * math.sin(B_ang))
    # line P->B->A : choose A,B on the same line through P
    m = -0.28
    import numpy as np
    xs = np.roots([1 + m * m, 2 * m * (-m * P[0]), (m * P[0]) ** 2 - R * R])
    pts = sorted([(x, m * (x - P[0])) for x in xs.real], key=lambda p: -p[0])
    B, A = pts
    line(ax, P, A, ACC2)
    line(ax, O, T, INK, 1, "--")
    dot(ax, O, "O", (-0.15, 0.1)); dot(ax, T, "T", (0, 0.17)); dot(ax, P, "P", (0.15, 0)); dot(ax, B, "A", (0.05, -0.2)); dot(ax, A, "B", (-0.15, -0.15))
    ax.text(1.6, 1.1, r"$PT^2 = PA \cdot PB$", fontsize=9.5, color=ACC)
    ax.set_xlim(-1.3, 3.5); ax.set_ylim(-1.3, 1.4)


@fig("triangle_centres", 3.4, 2.6)
def _(ax):
    A, B, C = (0.3, 2.2), (-1.6, 0), (2.0, 0)
    ax.add_patch(Polygon([A, B, C], closed=True, fill=False, ec=INK, lw=1.4))
    G = ((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3)
    for P, Q, R_ in [(A, B, C), (B, C, A), (C, A, B)]:
        M = ((Q[0] + R_[0]) / 2, (Q[1] + R_[1]) / 2)
        line(ax, P, M, ACC, 1, "--")
    dot(ax, G, "G", (0.18, 0.12), ACC)
    for p, l, o in [(A, "A", (0, 0.17)), (B, "B", (-0.15, -0.1)), (C, "C", (0.15, -0.1))]:
        dot(ax, p, l, o)
    ax.text(0.2, -0.35, "medians meet at G; AG : GD = 2 : 1", ha="center", fontsize=8.5, color=ACC)
    ax.set_xlim(-1.9, 2.3); ax.set_ylim(-0.55, 2.45)


@fig("angle_bisector", 3.2, 2.4)
def _(ax):
    A, B, C = (0.0, 2.0), (-1.7, 0), (2.1, 0)
    ax.add_patch(Polygon([A, B, C], closed=True, fill=False, ec=INK, lw=1.4))
    ab, ac = math.dist(A, B), math.dist(A, C)
    D = ((B[0] * ac + C[0] * ab) / (ab + ac), 0)
    line(ax, A, D, ACC)
    a1, a2 = ang(A, B), ang(A, C)
    md = ang(A, D)
    angle_mark(ax, A, md, a2, 0.45, ACC2); angle_mark(ax, A, a1, md, 0.55, ACC2)
    for p, l, o in [(A, "A", (0, 0.17)), (B, "B", (-0.15, -0.1)), (C, "C", (0.15, -0.1)), (D, "D", (0, -0.2))]:
        dot(ax, p, l, o)
    ax.text(0.2, -0.55, r"$\dfrac{BD}{DC} = \dfrac{AB}{AC}$", ha="center", fontsize=10, color=ACC)
    ax.set_xlim(-2, 2.4); ax.set_ylim(-0.85, 2.3)


@fig("bpt", 3.0, 2.3)
def _(ax):
    A, B, C = (0.2, 2.1), (-1.5, 0), (1.9, 0)
    k = 0.55
    D = (A[0] + k * (B[0] - A[0]), A[1] + k * (B[1] - A[1])); E = (A[0] + k * (C[0] - A[0]), A[1] + k * (C[1] - A[1]))
    ax.add_patch(Polygon([A, B, C], closed=True, fill=False, ec=INK, lw=1.4))
    line(ax, D, E, ACC)
    for p, l, o in [(A, "A", (0, 0.17)), (B, "B", (-0.15, -0.1)), (C, "C", (0.15, -0.1)), (D, "D", (-0.17, 0.05)), (E, "E", (0.17, 0.05))]:
        dot(ax, p, l, o)
    ax.text(0.2, -0.45, r"DE ∥ BC ⇒ $\dfrac{AD}{DB}=\dfrac{AE}{EC}$", ha="center", fontsize=9.5, color=ACC)
    ax.set_xlim(-1.8, 2.2); ax.set_ylim(-0.8, 2.3)


@fig("common_tangents", 3.6, 2.0)
def _(ax):
    O1, r1, O2, r2 = (0, 0), 1.0, (3.0, 0), 0.6
    ax.add_patch(Circle(O1, r1, fill=False, color=INK, lw=1.4)); ax.add_patch(Circle(O2, r2, fill=False, color=INK, lw=1.4))
    d = 3.0
    # direct common tangent (upper)
    phi = math.asin((r1 - r2) / d)
    n = (-math.sin(phi), math.cos(phi))
    P1 = (O1[0] + r1 * n[0], O1[1] + r1 * n[1]); P2 = (O2[0] + r2 * n[0], O2[1] + r2 * n[1])
    line(ax, P1, P2, ACC)
    # transverse (lower-left to upper-right crossing)
    psi = math.asin((r1 + r2) / d)
    n2 = (math.sin(psi), -math.cos(psi))
    Q1 = (O1[0] + r1 * n2[0], O1[1] + r1 * n2[1]); Q2 = (O2[0] - r2 * n2[0], O2[1] - r2 * n2[1])
    line(ax, Q1, Q2, ACC2)
    line(ax, O1, O2, INK, 1, "--")
    dot(ax, O1, r"$O_1$", (-0.05, -0.22)); dot(ax, O2, r"$O_2$", (0.05, -0.22))
    ax.text(1.5, 1.15, "direct", color=ACC, fontsize=8.5, ha="center"); ax.text(1.25, -0.75, "transverse", color=ACC2, fontsize=8.5, ha="center")
    ax.set_xlim(-1.2, 3.8); ax.set_ylim(-1.2, 1.35)


# ── Mensuration ─────────────────────────────────────────────────────────────
@fig("sector", 2.6, 2.3)
def _(ax):
    ax.add_patch(Wedge((0, 0), 1.6, 20, 95, fc=SOFT, ec=INK, lw=1.4))
    ax.add_patch(Circle((0, 0), 1.6, fill=False, color=INK, lw=0.8, ls="--"))
    angle_mark(ax, (0, 0), 20, 95, 0.35, ACC, r"$\theta$", 0.6)
    dot(ax, (0, 0), "O", (-0.12, -0.15))
    ax.text(0.95, 0.35, "r", color=INK, fontsize=10)
    ax.text(0.9, 1.65, r"arc $= \frac{\theta}{360}\,2\pi r$", color=ACC, fontsize=8.5)
    ax.set_xlim(-1.8, 2.0); ax.set_ylim(-1.8, 1.9)


@fig("three_circles", 2.6, 2.4)
def _(ax):
    r = 0.8
    C = [(0, 0), (2 * r, 0), (r, r * math.sqrt(3))]
    ax.add_patch(Polygon(C, closed=True, fc="#c4b5fd", ec="none", zorder=1))
    for c in C:
        ax.add_patch(Circle(c, r, fc="white", ec="none", zorder=2))
    ax.add_patch(Polygon(C, closed=True, fill=False, ec=ACC, lw=1.0, ls="--", zorder=3))
    for c in C:
        ax.add_patch(Circle(c, r, fill=False, color=INK, lw=1.4, zorder=4))
    ax.text(r, -1.15, "shaded gap " + r"$= (\sqrt{3}-\frac{\pi}{2})\,r^2$", ha="center", va="center", fontsize=8.5, color=ACC)
    ax.set_xlim(-0.9, 2.5); ax.set_ylim(-1.35, 2.3)


def solid_base(ax, cx, cy, rx, ry, c=INK):
    ax.add_patch(Arc((cx, cy), 2 * rx, 2 * ry, theta1=180, theta2=360, color=c, lw=1.4))
    ax.add_patch(Arc((cx, cy), 2 * rx, 2 * ry, theta1=0, theta2=180, color=c, lw=1.0, ls="--"))


@fig("solids", 6.4, 2.1)
def _(ax):
    ax.set_aspect("auto")
    # cylinder
    x = 0.0
    ax.add_patch(Ellipse((x, 1.6), 1.2, 0.3, fill=False, color=INK, lw=1.4)); solid_base(ax, x, 0, 0.6, 0.15)
    line(ax, (x - 0.6, 0), (x - 0.6, 1.6)); line(ax, (x + 0.6, 0), (x + 0.6, 1.6)); line(ax, (x, 0), (x + 0.6, 0), ACC, 1)
    ax.text(x + 0.3, -0.17, "r", color=ACC, ha="center", fontsize=9); ax.text(x - 0.78, 0.8, "h", fontsize=9)
    ax.text(x, -0.55, "Cylinder", ha="center", fontsize=9)
    # cone
    x = 1.9
    solid_base(ax, x, 0, 0.6, 0.15); line(ax, (x - 0.6, 0), (x, 1.7)); line(ax, (x + 0.6, 0), (x, 1.7))
    line(ax, (x, 0), (x, 1.7), ACC, 1, "--"); line(ax, (x, 0), (x + 0.6, 0), ACC, 1)
    ax.text(x + 0.42, 0.95, "l", fontsize=9); ax.text(x + 0.07, 0.75, "h", color=ACC, fontsize=9); ax.text(x + 0.3, -0.17, "r", color=ACC, ha="center", fontsize=9)
    ax.text(x, -0.55, "Cone", ha="center", fontsize=9)
    # frustum
    x = 3.8
    solid_base(ax, x, 0, 0.7, 0.17); ax.add_patch(Ellipse((x, 1.4), 0.7, 0.18, fill=False, color=INK, lw=1.4))
    line(ax, (x - 0.7, 0), (x - 0.35, 1.4)); line(ax, (x + 0.7, 0), (x + 0.35, 1.4))
    ax.text(x + 0.62, 0.75, "l", fontsize=9); ax.text(x, 1.58, "r", ha="center", fontsize=9, color=ACC); ax.text(x, -0.2, "R", ha="center", fontsize=9, color=ACC)
    ax.text(x, -0.55, "Frustum", ha="center", fontsize=9)
    # sphere / hemisphere
    x = 5.7
    ax.add_patch(Circle((x, 0.8), 0.75, fill=False, color=INK, lw=1.4))
    ax.add_patch(Arc((x, 0.8), 1.5, 0.35, theta1=180, theta2=360, color=INK, lw=1.0))
    ax.add_patch(Arc((x, 0.8), 1.5, 0.35, theta1=0, theta2=180, color=INK, lw=0.8, ls="--"))
    line(ax, (x, 0.8), (x + 0.75, 0.8), ACC, 1); ax.text(x + 0.37, 0.9, "r", color=ACC, fontsize=9)
    ax.text(x, -0.55, "Sphere", ha="center", fontsize=9)
    ax.set_xlim(-0.9, 6.6); ax.set_ylim(-0.75, 1.95)


# ── Trigonometry / heights ─────────────────────────────────────────────────
@fig("right_triangle", 2.8, 2.1)
def _(ax):
    A, B, C = (0, 0), (2.4, 0), (2.4, 1.5)
    ax.add_patch(Polygon([A, B, C], closed=True, fill=True, fc=SOFT, ec=INK, lw=1.4))
    right_mark(ax, B, (-1, 0), (0, 1))
    angle_mark(ax, A, 0, ang(A, C), 0.5, ACC, r"$\theta$", 0.75)
    ax.text(1.2, -0.2, "Base (B)", ha="center", fontsize=8.5)
    ax.text(2.55, 0.75, "Perp. (P)", ha="left", va="center", fontsize=8.5)
    ax.text(1.0, 0.95, "Hyp. (H)", ha="center", fontsize=8.5, rotation=32)
    ax.set_xlim(-0.2, 3.6); ax.set_ylim(-0.4, 1.75)


@fig("heights_two_angles", 3.6, 2.2)
def _(ax):
    T, F = (3.0, 1.73), (3.0, 0)
    A, B = (0, 0), (2.0, 0)
    line(ax, (-0.2, 0), (3.4, 0)); line(ax, F, T, INK, 2.2)
    line(ax, A, T, ACC); line(ax, B, T, ACC2)
    angle_mark(ax, A, 0, ang(A, T), 0.55, ACC, r"$\alpha$", 0.8)
    angle_mark(ax, B, 0, ang(B, T), 0.35, ACC2, r"$\beta$", 0.58)
    right_mark(ax, F, (-1, 0), (0, 1))
    for p, l, o in [(A, "A", (0, -0.17)), (B, "B", (0, -0.17)), (F, "F", (0.15, -0.12)), (T, "T", (0.15, 0.08))]:
        dot(ax, p, l, o)
    ax.text(1.0, -0.42, "d", ha="center", fontsize=9); ax.text(3.18, 0.85, "h", fontsize=9)
    ax.text(1.4, 1.4, r"$h=\dfrac{d}{\cot\alpha-\cot\beta}$", fontsize=9, color=ACC, ha="center")
    ax.set_xlim(-0.3, 3.6); ax.set_ylim(-0.6, 2.0)


# ── Coordinate / stats ─────────────────────────────────────────────────────
@fig("section_formula", 3.2, 1.6)
def _(ax):
    A, B = (0, 0), (3.0, 1.2)
    P = ((2 * B[0] + 3 * A[0]) / 5, (2 * B[1] + 3 * A[1]) / 5)
    line(ax, A, B)
    dot(ax, A, r"$A(x_1,y_1)$", (0, -0.22)); dot(ax, B, r"$B(x_2,y_2)$", (0, 0.22)); dot(ax, P, "P", (0, 0.2), ACC)
    ax.text(0.55, 0.42, "m", color=ACC, fontsize=9); ax.text(2.1, 1.07, "n", color=ACC, fontsize=9)
    ax.set_xlim(-0.6, 3.6); ax.set_ylim(-0.45, 1.55)


@fig("boats", 3.6, 1.4)
def _(ax):
    ax.set_aspect("auto")
    ax.annotate("", xy=(3.2, 0.9), xytext=(0.2, 0.9), arrowprops=dict(arrowstyle="->", color=ACC, lw=1.6))
    ax.text(1.7, 1.05, "Downstream  D = B + S", ha="center", color=ACC, fontsize=9)
    ax.annotate("", xy=(0.2, 0.3), xytext=(3.2, 0.3), arrowprops=dict(arrowstyle="->", color=ACC2, lw=1.6))
    ax.text(1.7, 0.45, "Upstream  U = B − S", ha="center", color=ACC2, fontsize=9)
    ax.text(1.7, -0.05, "B = (D+U)/2,  S = (D−U)/2", ha="center", fontsize=9)
    ax.set_xlim(0, 3.4); ax.set_ylim(-0.2, 1.25)


if __name__ == "__main__":
    for name, run in FIGS.items():
        run()
    print(f"{len(FIGS)} figures -> {OUT}")
