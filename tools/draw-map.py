"""Draws assets/img/standard-pipeline.svg: the standard pipeline as the dashboard's pipeline map draws it, laid out on a grid
for the page: the main path in one row, the other endings below, and no lines crossing. The cards carry what the map's
cards carry: a stacked card behind, an icon, a count, the skills, and the agent who runs the step on the bottom edge; the
groups are framed and named, the background is the map's dotted grid, and lines say what they do. It is written by hand,
so run it again after changing it here if the pipeline changes:  python3 tools/draw-map.py
"""
RED, BLUE, VIOLET, GREY, TEAL, AMBER = '#ff5c52', '#4493f8', '#a371f7', '#6b7483', '#2dd4bf', '#d29922'
W, H = 156, 100
X = [90, 290, 490, 690, 890]          # column centres
TOP, LOW, OVER = 250, 450, 100  # row centres, and the corridor over them
SIDE = 62                             # vertical lines leave and enter a card here, right of its centre (the agent is in the middle)
start, build, check, review, done = X
half, tall = W // 2, H // 2


def path(d, colour, dash=''):
    dashed = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<path d="{d}" stroke="{colour}" stroke-width="2.6"{dashed} marker-end="url(#a{colour.lstrip("#")})"/>'


def pill(x, y, text):
    """A line's label: a dark pill on the line."""
    w = len(text) * 6.9 + 20
    return (f'<rect x="{x - w / 2:.1f}" y="{y - 13}" width="{w:.1f}" height="26" rx="13" fill="#11141c" stroke="#3a4050"/>'
            f'<text x="{x}" y="{y + 4.5}" class="lbl">{text}</text>')


def frame(x1, y1, x2, y2, name):
    """A group, as the map frames one: a quiet rounded box with its name in the corner."""
    return (f'<rect x="{x1}" y="{y1}" width="{x2 - x1}" height="{y2 - y1}" rx="16" fill="#0b0d13" fill-opacity=".55" stroke="#262b38" stroke-width="1.5"/>'
            f'<text x="{x1 + 14}" y="{y1 + 20}" class="grp">{name}</text>')


AGENTS = {  # initials, circle fill, text colour
    'factory': ('FC', '#0f2a28', TEAL), 'builder': ('BU', '#1a7f37', '#ffffff'),
    'reviewer': ('RE', '#bf3989', '#ffffff'), 'handoff': ('HA', '#f2c94c', '#1a1400'),
}


def node(x, y, title, colour, fill, *, under=None, skills=(), agent='factory', count=None, tag=False, hexagon=False):
    left, top = x - half, y - tall
    if hexagon:
        shape = lambda dx, dy: (f'<path d="M{left + dx} {y + dy}L{left + 18 + dx} {top + dy}H{x + half - 18 + dx}'
                                f'L{x + half + dx} {y + dy}L{x + half - 18 + dx} {top + H + dy}H{left + 18 + dx}Z"')
    else:
        shape = lambda dx, dy: f'<rect x="{left + dx}" y="{top + dy}" width="{W}" height="{H}" rx="14"'
    # The stacked card behind, as the map shows a step that opens into more.
    out = f'{shape(6, 6)} fill="{fill}" stroke="{colour}" stroke-opacity=".45" stroke-width="1.5"/>'
    out += f'{shape(0, 0)} fill="{fill}" stroke="{colour}" stroke-width="2"/>'
    # The icon in the corner: a shield for the check, a card for every other step.
    ix, iy = left + (22 if hexagon else 12), top + (6 if hexagon else 12)
    if hexagon:
        out += f'<path d="M{ix + 6} {iy}l6 2.4v4.2c0 3.6-2.6 6.2-6 7.4-3.4-1.2-6-3.8-6-7.4v-4.2z" stroke="{colour}" stroke-width="1.6"/>'
    else:
        out += (f'<rect x="{ix}" y="{iy}" width="13" height="11" rx="2" stroke="{colour}" stroke-width="1.5"/>'
                f'<path d="M{ix} {iy + 4}H{ix + 13}M{ix + 4.5} {iy + 4}V{iy + 11}" stroke="{colour}" stroke-width="1.2"/>')
    if tag:
        out += (f'<rect x="{left + 8}" y="{top - 12}" width="60" height="24" rx="6" fill="{TEAL}"/>'
                f'<text x="{left + 38}" y="{top + 5}" class="tag">STAGE</text>')
    if count is not None:  # how many parts the step has, as the map counts them
        bx = x + 6
        out += (f'<rect x="{bx}" y="{top - 11}" width="46" height="22" rx="11" fill="#0b0d13" stroke="{colour}" stroke-width="1.4"/>'
                f'<text x="{bx + 23}" y="{top + 4.5}" class="cnt" fill="{colour}">⤢ {count}</text>')
    # Connection dots where lines can meet the card.
    for px in (left, x + half):
        out += f'<circle cx="{px}" cy="{y}" r="4.5" fill="#0b0d13" stroke="{colour}" stroke-width="1.6"/>'
    out += f'<text x="{x}" y="{y - 6}" class="t">{title}</text>'
    if skills:  # the skills the step uses, as chips
        widths = [len(s) * 7.4 + 14 for s in skills]
        cx = x - (sum(widths) + 6 * (len(widths) - 1)) / 2
        for s, w in zip(skills, widths):
            out += (f'<rect x="{cx:.1f}" y="{y + 7}" width="{w}" height="22" rx="11" fill="none" stroke="{colour}" stroke-opacity=".7"/>'
                    f'<text x="{cx + w / 2:.1f}" y="{y + 22.5}" class="chip" fill="{colour}">{s}</text>')
            cx += w + 6
    elif under:
        out += f'<text x="{x}" y="{y + 22}" class="u">{under}</text>'
    # The agent who runs it, on the bottom edge.
    initials, circle, ink = AGENTS[agent]
    name = '@' + agent
    pw = len(name) * 7.1 + 42
    px = x - pw / 2
    out += (f'<rect x="{px:.1f}" y="{top + H - 14}" width="{pw:.1f}" height="28" rx="14" fill="#0b0d13" stroke="#3a4050"/>'
            f'<circle cx="{px + 15:.1f}" cy="{top + H}" r="11" fill="{circle}" stroke="{TEAL if agent == "factory" else circle}" stroke-width="1.4"/>'
            f'<text x="{px + 15:.1f}" y="{top + H + 4}" class="ini" fill="{ink}">{initials}</text>'
            f'<text x="{px + 32:.1f}" y="{top + H + 4.5}" class="who">{name}</text>')
    return out


edges = [
    path(f'M{start + half} {TOP}H{build - half - 2}', BLUE),
    path(f'M{build + half} {TOP}H{check - half - 2}', VIOLET),
    path(f'M{check + half} {TOP}H{review - half - 2}', RED),
    path(f'M{review + half} {TOP}H{done - half - 2}', GREY),
    path(f'M{start + SIDE} {TOP + tall}V{LOW - tall - 2}', RED, '4 6'),                       # stopped
    path(f'M{check + SIDE} {TOP + tall}V{LOW - tall - 2}', RED),                              # rejected
    path(f'M{review + SIDE} {TOP + tall}V{LOW - tall - 2}', RED),                             # to handoff
    path(f'M{review + half} {LOW}H{done - half - 2}', GREY),                                  # taken over
    path(f'M{review} {TOP - tall}V{OVER}H{build}V{TOP - tall - 14}', RED, '9 7'),             # the loop
]

frames = [
    frame(start - half - 10, LOW - tall - 30, start + half + 16, LOW + tall + 24, 'Override'),
    frame(check - half - 10, TOP - tall - 30, check + half + 16, LOW + tall + 24, 'Gate'),
    frame(done - half - 10, TOP - tall - 30, done + half + 6, LOW + tall + 24, 'Outcome'),
]

stage, end = (TEAL, '#0d2426'), (AMBER, '#201c14')
nodes = [
    node(start, TOP, 'Start', *stage, under='a job starts', tag=True),
    node(build, TOP, 'Build', *stage, skills=('tdd', 'debugging'), agent='builder', count=10, tag=True),
    node(check, TOP, 'Check code', RED, '#2a1417', under='fresh container', count=8, hexagon=True),
    node(review, TOP, 'Review', *stage, skills=('code-review', '+1'), agent='reviewer', count=7, tag=True),
    node(done, TOP, 'ready', *end, under='PR opened', count=5),
    node(start, LOW, 'stopped', *end, under='by a person', count=4),
    node(check, LOW, 'rejected', *end, under='guard violation', count=3),
    node(review, LOW, 'Handoff', *stage, skills=('code-review',), agent='handoff', count=7, tag=True),
    node(done, LOW, 'taken over', *end, under='to a person', count=5),
]

labels = pill(start + SIDE, (TOP + LOW) // 2, 'stops') + pill(check + SIDE, (TOP + LOW) // 2, 'guard violation') + pill(review + SIDE, (TOP + LOW) // 2, 'stuck')
middle = (build + review) // 2
labels += (f'<rect x="{middle - 125}" y="{OVER - 17}" width="250" height="34" rx="17" fill="#2a1417" stroke="{RED}"/>'
           f'<text x="{middle}" y="{OVER + 6}" class="loop">↻ repeat loop · up to 2×</text>')

markers = ''.join(f'<marker id="a{c.lstrip("#")}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="12" markerHeight="12" '
                  f'orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L10 5L0 10z" fill="{c}"/></marker>'
                  for c in (RED, BLUE, VIOLET, GREY))
# The map's dotted grid.
grid = ('<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1.1" fill="#232838"/></pattern>')
style = ('text{font-family:Inter,system-ui,sans-serif;text-anchor:middle;fill:#f2f3f7}.t{font-size:19px;font-weight:700}'
         '.u{font-size:13.5px;fill:#a4abbb}.tag{font-size:14px;font-weight:700;fill:#06201d}'
         '.loop{font-size:17px;font-weight:700;fill:#ffb1aa}.lbl{font-size:12px;font-weight:600;fill:#e6e8ee}'
         '.chip{font-size:12px;font-weight:600}.cnt{font-size:12px;font-weight:700;font-family:ui-monospace,monospace}'
         '.ini{font-size:10px;font-weight:800}.who{font-size:12px;fill:#c8ccd8;text-anchor:start;font-family:ui-monospace,monospace}'
         '.grp{font-size:13px;fill:#7d8496;text-anchor:start;font-family:ui-monospace,monospace}')
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 50 980 510" width="980" height="510" fill="none">'
       f'<style>{style}</style><defs>{markers}{grid}</defs><rect x="0" y="50" width="980" height="510" fill="url(#dots)"/>'
       f'{"".join(frames)}{"".join(edges)}{"".join(nodes)}{labels}</svg>')
open('assets/img/standard-pipeline.svg', 'w').write(svg)
print(len(svg), 'bytes')
