"""Ripple-effect dependency graph for CR:
Allow Original Reporters to Withdraw Their Own Reports.

Layout follows Version 1; content is source-verified (see written report for
line references). withdraw() and can_withdraw($user) are PROPOSED, not existing.

Run: python3 ripple_graph.py   (needs matplotlib) -> ripple-effect-graph.png
"""
import os
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
from matplotlib.lines import Line2D

W, H = 1420, 1160
fig = plt.figure(figsize=(W / 100, H / 100), dpi=160)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, W)
ax.set_ylim(H, 0)
ax.axis("off")
BG = "white"
fig.patch.set_facecolor(BG)
FONT = "DejaVu Sans"

PANELS = [
    (20, 300, "SIS\n(Direct Change)", "#fdecec", "#ef8f8f"),
    (380, 300, "Ripple Level 1\n(Direct Dependencies)", "#fff1e3", "#f4b27a"),
    (740, 300, "Ripple Level 2\n(Transitive Dependencies)", "#fcf6e1", "#e3c97a"),
    (1100, 300, "Ripple Level 3 (Tests)\n& FPIS Summary", "#e8f4fb", "#7fc1df"),
]
P_TOP, P_BOT = 82, 1078

STYLE = {
    "sis": ("#ffd0d0", "#c62828"),
    "l1": ("#ffdcbc", "#e2711d"),
    "l2": ("#ffea9e", "#b8860b"),
    "l3": ("#bfe6f8", "#0b6fa4"),
    "fp": ("#f4f4f4", "#888888"),
}
EDGE_C = {"sis": "#c62828", "l1": "#d9661a", "l2": "#0b6fa4", "cand": "#777777"}

nodes = {}
NW, NH = 250, 84
# nine shared rows so that most arrows run horizontally
ROW = [183 + 105 * i for i in range(9)]
COLX = [x + (w - NW) / 2 for x, w, *_ in PANELS]


def panel(x, w, title, face, edge):
    ax.add_patch(FancyBboxPatch((x, P_TOP), w, P_BOT - P_TOP,
                                boxstyle="round,pad=0,rounding_size=10", fc=face, ec=edge, lw=1.2))
    ax.text(x + w / 2, P_TOP + 25, title, ha="center", va="center", fontsize=8.5,
            fontweight="bold", family=FONT, color="#1a1a1a")


def node(key, col, r, style, title, body, tag, dashed=False, h=NH, badge=None):
    face, edge = STYLE[style]
    x, y = COLX[col], ROW[0] + 105 * r - h / 2
    cy = y + h / 2
    ax.add_patch(FancyBboxPatch((x, y), NW, h, boxstyle="round,pad=0,rounding_size=8",
                                fc=face, ec=edge, lw=1.3,
                                linestyle=(0, (4, 3)) if dashed else "-"))
    nt = title.count("\n") + 1
    ty = cy - (nt * 10 + 32) / 2
    ax.text(x + NW / 2, ty, title, ha="center", va="top", fontsize=7, fontweight="bold",
            family=FONT, color="#1a1a1a", linespacing=1.25)
    ax.text(x + NW / 2, ty + nt * 10 + 6, body + f"\n[{tag}]", ha="center", va="top",
            fontsize=6.3, family=FONT, color="#333", linespacing=1.35)
    if badge:
        ax.text(x + NW - 8, y, badge[0], ha="right", va="center", fontsize=5.4,
                fontweight="bold", family=FONT, color="white",
                bbox=dict(boxstyle="round,pad=0.25", fc=badge[1], ec="none"))
    nodes[key] = (x, y, NW, h)


def pt(key, side, f=0.5):
    x, y, w, h = nodes[key]
    return {"r": (x + w, y + h * f), "l": (x, y + h * f),
            "t": (x + w * f, y), "b": (x + w * f, y + h)}[side]


def arrow(a, b, label, color, sa="r", sb="l", fa=0.5, fb=0.5, dashed=False, lpos=0.5):
    (x1, y1), (x2, y2) = pt(a, sa, fa), pt(b, sb, fb)
    ax.annotate("", xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle="-|>", color=color, lw=1.1, mutation_scale=10,
                                linestyle=(0, (4, 3)) if dashed else "-", shrinkA=0, shrinkB=0))
    lx, ly = x1 + (x2 - x1) * lpos, y1 + (y2 - y1) * lpos
    ax.text(lx, ly, label, ha="center", va="center", fontsize=6, color=color, family=FONT,
            bbox=dict(fc="white", ec="none", pad=0.6, alpha=0.92))


# ---- title -------------------------------------------------------------------
ax.text(W / 2, 28, "Ripple-Effect Dependency Graph: Allow Original Reporters to Withdraw Their Own Reports",
        ha="center", va="center", fontsize=12, fontweight="bold", family=FONT, color="#1a1a1a")
ax.text(W / 2, 54, "CR Scope: an authenticated original reporter may withdraw (hide) their own report while it "
        "is still open and not fixed, with no reputation penalty", ha="center", va="center",
        fontsize=7.5, family=FONT, color="#444")
for p in PANELS:
    panel(*p)

# ---- SIS (Modify) --------------------------------------------------------------
node("S1", 0, 2, "sis", "2. Report.pm::withdraw()\n(proposed new action)",
     "Reporter-specific; hides an open report;\nno council reputation penalty", "Modify",
     badge=("PROPOSED - REPORTER", "#c62828"))
node("S3", 0, 5, "sis", "1. baiki/report/display.html\n(active Baiki report page)",
     "Add owner-only Withdraw control\n+ CSRF token", "Modify")
node("S2", 0, 6.6, "sis", "3. Problem.pm::can_withdraw($user)\n(proposed new method)",
     "Ownership + open-state\neligibility check", "Modify",
     badge=("PROPOSED - REPORTER", "#c62828"))

# ---- Level 1: direct dependencies ---------------------------------------------
node("E", 1, 0, "l1", "4. Report.pm::delete()\n(existing council hide)",
     "Council-side removal; applies -1 reputation;\nmust stay separate from self-withdrawal",
     "Retest Only", badge=("EXISTING - COUNCIL", "#555555"))
node("A", 1, 1, "l1", "5. Report.pm::id ->\nload_problem_or_display_error()",
     "Shared report route; hidden\nreport returns HTTP 410", "Retest Only")
node("B", 1, 2, "l1", "6. Auth.pm::check_csrf_token",
     "Existing CSRF validation\nreused by withdraw", "Retest Only")
node("F", 1, 3, "fp", "7. DB::AdminLog",
     "Council delete logs state changes;\nreporter audit need not established", "Candidate Impact",
     dashed=True)
node("V", 1, 4, "l1", "8. Problem.pm::hidden_states()\n/ visible_states()",
     "'hidden' is excluded from\nvisible report states", "Retest Only")
node("LC", 1, 5, "l1", "9. locale/ms_MY/ FixMyStreet.po\n(Malay locale)",
     "Add translations if new user-facing\nmessages are introduced",
     "Conditional Modify")
node("O", 1, 6, "l1", "10. Problem.pm - belongs_to user",
     "Links a report to its\noriginal reporter (user_id)", "Retest Only")
node("C", 1, 7, "l1", "11. Problem.pm::is_open()\n/ open_states()",
     "Open-state check; fixed states\nare a separate type", "Retest Only")

# ---- Level 2: transitive dependencies -----------------------------------------
node("X", 2, 3, "l2", "12. Other visible_states() users",
     "Nearby.pm, Dashboard.pm, Open311.pm,\nPhoto.pm, Body.pm, Admin/Stats.pm,\nResultSet/Problem.pm queries", "Retest Only")
node("R", 2, 5, "l2", "13. Reports.pm::\nstash_report_filter_status()",
     "'my' page defaults to 'all'\n= visible_states()", "Retest Only")
node("H", 2, 8, "l2", "14. State.pm (ResultSet)\nopen / closed / fixed",
     "Defines which states\ncount as open", "Retest Only")

# ---- Level 3: tests ----------------------------------------------------------
node("T3", 3, 0, "l3", "15. report_inspect.t (L617-624)\n'test negative reputation'",
     "Council remove_from_site lowers\nreputation by 1; must not regress", "Retest Only",
     badge=("EXISTING - COUNCIL", "#555555"))
node("T2", 3, 1, "l3", "16. report_display.t\n(existing access tests)",
     "Hidden report -> 410;\nnon-owner -> 403", "Retest Only")
node("T1", 3, 2, "l3", "17. report_display.t\n(proposed withdrawal tests)",
     "Owner withdraws; other user, fixed/closed\nreport, missing CSRF refused; reputation kept", "Modify / New Tests", badge=("PROPOSED - REPORTER", "#c62828"))
node("T4", 3, 4, "l3", "18. t/app/model/problem.t\n(visible_states test)",
     "Expected set excludes hidden,\npartial and unconfirmed", "Retest Only")

node("M", 3, 5, "l3", "19. My.pm::get_problems()\n-> My Reports Listing",
     "Applies filter_problem_states to the query;\nwithdrawn (hidden) report no longer listed", "Retest Only")

fy = ROW[0] + 105 * 6 - NH / 2
fh = ROW[0] + 105 * 8 + NH / 2 - fy
fx = COLX[3]
ax.add_patch(FancyBboxPatch((fx, fy), NW, fh, boxstyle="round,pad=0,rounding_size=8",
                            fc=STYLE["fp"][0], ec=STYLE["fp"][1], lw=1.3, linestyle=(0, (4, 3))))
ax.text(fx + NW / 2, fy + 18, "Verified False Positives (FPIS)", ha="center", va="center",
        fontsize=7, fontweight="bold", family=FONT, color="#1a1a1a")
ax.text(fx + 14, fy + 38,
        "• report_display.t user-details\n   permission display tests\n   (approx. L449-475): unrelated\n"
        "• report_inspect.t positive\n   reputation test: unrelated\n"
        "• Cobrand users_can_hide: gates\n   the council delete only\n"
        "• Problem relations: soft hide,\n   no rows deleted or cascaded\n"
        "• Report.pm::inspect hide:\n   separate council workflow",
        ha="left", va="top", fontsize=6.2, family=FONT, color="#333", linespacing=1.4)

# ---- arrows ------------------------------------------------------------------
c = EDGE_C["sis"]
arrow("S3", "S1", "POST", c, "t", "b")
arrow("S3", "S2", "uses", c, "b", "t")
arrow("S1", "E", "preserve\nexisting workflow", c, fa=0.1, lpos=0.55)
arrow("S1", "A", "chain", c, fa=0.3, lpos=0.6)
arrow("S1", "B", "call", c, fa=0.5, lpos=0.6)
arrow("S1", "F", "candidate", EDGE_C["cand"], fa=0.7, dashed=True, lpos=0.6)
arrow("S1", "V", "state", c, fa=0.9, lpos=0.6)
arrow("S3", "LC", "template", c)
arrow("S2", "O", "checks ownership", c, fa=0.3, lpos=0.5)
arrow("S2", "C", "checks eligibility", c, fa=0.7, lpos=0.5)
# withdraw() calls can_withdraw(): elbow in the left margin, past the template node
x1, y1 = pt("S1", "l", 0.6)
x2, y2 = pt("S2", "l", 0.4)
mx = COLX[0] - 14
ax.plot([x1, mx, mx], [y1, y1, y2], color=c, lw=1.1)
ax.annotate("", xy=(x2, y2), xytext=(mx, y2),
            arrowprops=dict(arrowstyle="-|>", color=c, lw=1.1, mutation_scale=10, shrinkA=0, shrinkB=0))
ax.text(mx, (y1 + y2) / 2, "call", rotation=90, ha="center", va="center", fontsize=6,
        color=c, family=FONT, bbox=dict(fc=PANELS[0][3], ec="none", pad=0.6))

c = EDGE_C["l1"]
arrow("A", "E", "chain", c, "t", "b")
arrow("V", "X", "uses visible_states()", c, fa=0.25, lpos=0.5)
arrow("V", "R", "uses visible_states()", c, fa=0.75, lpos=0.5)
arrow("R", "M", "passes filtered states", c)
arrow("C", "H", "calls State ResultSet", c, fa=0.75)

c = EDGE_C["l2"]
arrow("E", "T3", "reputation regression", c)
arrow("A", "T2", "retest visibility", c)
arrow("B", "T1", "test", c)
arrow("V", "T4", "retest visibility", c)

# ---- legend ------------------------------------------------------------------
ly = 1118
ax.add_patch(FancyBboxPatch((20, ly - 22), W - 40, 44, boxstyle="round,pad=0,rounding_size=6",
                            fc="white", ec="#bbbbbb", lw=1))
items = [("sis", "SIS / Modify", False, 140), ("l1", "Direct Dependencies", False, 175),
         ("l2", "Transitive Dependencies", False, 190), ("l3", "Tests / Retest Only", False, 165),
         ("fp", "Candidate Impact / FPIS", True, 195)]
x = 40
for k, lab, d, step in items:
    ax.add_patch(FancyBboxPatch((x, ly - 8), 26, 16, boxstyle="round,pad=0,rounding_size=3",
                                fc=STYLE[k][0], ec=STYLE[k][1], lw=1.1,
                                linestyle=(0, (3, 2)) if d else "-"))
    ax.text(x + 34, ly, lab, va="center", fontsize=6.8, family=FONT, color="#333")
    x += step
for lab, col, d, step in [("Verified / proposed relationship", "#444", False, 235),
                          ("Candidate Impact", EDGE_C["cand"], True, 0)]:
    ax.add_line(Line2D([x, x + 40], [ly, ly], color=col, lw=1.2,
                       linestyle=(0, (4, 3)) if d else "-"))
    ax.annotate("", xy=(x + 44, ly), xytext=(x + 38, ly),
                arrowprops=dict(arrowstyle="-|>", color=col, lw=1.2, mutation_scale=9))
    ax.text(x + 52, ly, lab, va="center", fontsize=6.8, family=FONT, color="#333")
    x += step

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ripple-effect-graph.png")
fig.savefig(out, dpi=160, facecolor=BG)
print(out)
