# Linear shell + helpers shared by linear-19-project and linear-36-settings (both Mobbin captures at 1.26984, viewport 1512x945).
# Positions are written in REFERENCE IMAGE px and converted to CSS px with K. The shell = frame, inset canvas, status bar, help button.
K = 1 / 1.26984
INK, BODY, GREY, NAV = '#1c1c1c', '#2d2d2d', '#5d5d5d', '#555555'
PROP = '#2b2b2b'
EMAIL = 'jordanmoss.sample@email.co'  # synthetic; 26 chars and within 0.2 CSS px of the reference email's width at 13 px
out = []


def c(v):
    return round(v * K, 2)


def T(x, cap, text, size=13, w=400, col=INK, lh=16, extra=''):
    """Text whose left ink edge is near image x and whose cap top is at image y `cap`."""
    top = cap * K - (lh / 2 - 0.3637 * size)
    left = x * K - 0.06 * size  # Inter left side bearing, roughly
    out.append(f'<div class="a" style="left:{left:.2f}px;top:{top:.2f}px;font-size:{size}px;line-height:{lh}px;'
               f'font-weight:{w};color:{col};{extra}">{text}</div>')


def B(x0, y0, x1, y1, style):
    """Box from image coords (inclusive edges)."""
    out.append(f'<div class="a" style="left:{c(x0)}px;top:{c(y0)}px;width:{c(x1 - x0 + 1)}px;height:{c(y1 - y0 + 1)}px;{style}"></div>')


def I(x0, y0, x1, y1, body, vb='0 0 16 16', col='#5d5d5d', sw=1.25, fill='none'):
    """Icon: SVG drawn in a 16-unit box mapped onto the image-coord ink box."""
    out.append(f'<svg class="a" style="left:{c(x0)}px;top:{c(y0)}px;width:{c(x1 - x0 + 1)}px;height:{c(y1 - y0 + 1)}px" '
               f'viewBox="{vb}" fill="{fill}" stroke="{col}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{body}</svg>')


# ---------- icon bodies (hand-drawn, 16-unit boxes) ----------
INBOX = '<path d="M2 9l2-6h8l2 6v4H2z"/><path d="M2 9h4l1 2h2l1-2h4"/>'
MYISS = '<path d="M2 5V2h3M11 2h3v3M14 11v3h-3M5 14H2v-3"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/>'
CUBE = '<path d="M8 1.5l6 3.2v6.6L8 14.5l-6-3.2V4.7z"/><path d="M2 4.7l6 3.2 6-3.2M8 7.9v6.6"/>'
LAYERS = '<path d="M8 2l6 3.5L8 9 2 5.5z"/><path d="M2 9l6 3.5L14 9"/>'
DOTS = '<circle cx="3" cy="8" r="1.1" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1.1" fill="currentColor" stroke="none"/><circle cx="13" cy="8" r="1.1" fill="currentColor" stroke="none"/>'
ISSUES = '<rect x="2" y="2" width="9" height="9" rx="2"/><path d="M5 14h7a2 2 0 002-2V5"/>'
PLUS = '<path d="M8 2v12M2 8h12"/>'
GH = '<circle cx="8" cy="8" r="6.3"/><path d="M6 14v-2.5c0-1 .4-1.6 1-2-2-.2-3.3-1-3.3-3 0-.7.3-1.3.7-1.8-.1-.4-.1-1 .1-1.6.8 0 1.4.4 1.9.8a6 6 0 013.2 0c.5-.4 1.1-.8 1.9-.8.2.6.2 1.2.1 1.6.4.5.7 1.1.7 1.8 0 2-1.3 2.8-3.3 3 .6.4 1 1 1 2V14"/>'
SEARCH = '<circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5L14 14"/>'
COMPOSE = '<path d="M13 9v3.5a1.5 1.5 0 01-1.5 1.5h-8A1.5 1.5 0 012 12.5v-8A1.5 1.5 0 013.5 3H7"/><path d="M12 2l2 2-6 6H6V8z"/>'
STAR = '<path d="M8 1.8l1.9 3.9 4.2.6-3 3 .7 4.2L8 11.5l-3.8 2 .7-4.2-3-3 4.2-.6z"/>'
LINK = '<path d="M7 9l2-2"/><path d="M6 5l1.5-1.5a3 3 0 014.2 4.2L10 9.3M6 6.7L4.3 8.4a3 3 0 004.2 4.2L10 11"/>'
BELL = '<path d="M4 11V7a4 4 0 018 0v4l1.5 1.5h-11z"/><path d="M6.5 14a1.5 1.5 0 003 0"/><path d="M9.5 12.5l1.5 1.5 3-3"/>'
CHAT = '<path d="M8 2.5a5.5 5.5 0 00-4.8 8.2L2.5 13.5l2.8-.7A5.5 5.5 0 108 2.5z"/><path d="M5.8 8.2l1.6 1.5 3-3"/>'
PANEL = '<rect x="2" y="3" width="12" height="10" rx="2"/><rect x="8.5" y="5" width="3.5" height="6" rx=".6" fill="currentColor" stroke="none"/>'
EDIT = COMPOSE
CHEV = '<path d="M6 3l5 5-5 5"/>'
ARROW = '<path d="M2 8h11M9 4l4 4-4 4"/>'
CAL = '<rect x="2" y="2.5" width="12" height="11" rx="2.5"/><path d="M2 6h12"/>'
CALIN = '<rect x="2" y="2.5" width="12" height="11" rx="2.5"/><path d="M2 6h12M7 10h6M11 8l2 2-2 2"/>'
DIAM = '<path d="M8 1.5L14.5 8 8 14.5 1.5 8z"/>'
BUBBLE = '<path d="M8 2.5c-3.3 0-5.5 2.2-5.5 5 0 1.4.6 2.6 1.6 3.5L3.5 14l3-1.2c.5.1 1 .2 1.5.2 3.3 0 5.5-2.2 5.5-5s-2.2-5.5-5.5-5.5z"/>'
EMOJI = '<circle cx="7.5" cy="8.5" r="5.5"/><path d="M5.5 10.2c1.1 1.2 2.9 1.2 4 0"/><circle cx="5.8" cy="7.3" r=".6" fill="currentColor"/><circle cx="9.2" cy="7.3" r=".6" fill="currentColor"/><path d="M12 1.5v3M10.5 3h3"/>'
PULSE = '<path d="M3 10l3-3 2.5 2.5L13 5"/>'
SEND = '<path d="M2.5 2.5l11 5.5-11 5.5 2-5.5z"/>'
HIST = '<path d="M2.8 6A5.5 5.5 0 112.5 8"/><path d="M2.5 3v3h3M8 5v3.2l2 1.3"/>'
PEOPLE = '<circle cx="6" cy="5" r="2.2" fill="currentColor"/><circle cx="11" cy="6" r="1.8" fill="currentColor"/><path d="M1.5 13c0-2.4 2-4 4.5-4s4.5 1.6 4.5 4zM10.5 9.2c2.2 0 4 1.3 4 3.3h-3.5" fill="currentColor"/>'
LEAD = '<circle cx="8" cy="4.5" r="2" fill="currentColor"/><path d="M3 13l1.5-3M13 13l-1.5-3M6 9.5h4" stroke-dasharray="1.6 1.6"/>'
NOASSIGN = '<circle cx="8" cy="6" r="2.4"/><path d="M3.5 13.5c.8-2 2.5-3 4.5-3s3.7 1 4.5 3" /><path d="M2 5l.01 0M14 5l.01 0M3.5 2.5l.01 0M12.5 2.5l.01 0" stroke-width="2"/>'


def AV(x0, y0, x1, y1, letters='JM', bg='#674192', fs=None):
    w = c(x1 - x0 + 1)
    out.append(f'<div class="a av" style="left:{c(x0)}px;top:{c(y0)}px;width:{w}px;height:{w}px;background:{bg};'
               f'font-size:{fs or round(w * 0.42, 1)}px">{letters}</div>')



def shell():
    """Frame + inset canvas (image x 310..1909, y 10.5..1153.5), Ask Linear status bar, help button."""
    # canvas: image x 310..1909, y 10.5..1153.5
    out.append(f'<div class="canvas" style="left:{c(309.5)}px;top:{c(10)}px;width:{c(1910 - 309.5)}px;height:{c(1154 - 10)}px"></div>')
    # bottom status bar
    I(1753, 1170, 1768, 1185, SEND, col='#5f5f5f')
    T(1777, 1171, 'Ask Linear', 13, 400, GREY)
    I(1881, 1169, 1897, 1185, HIST, col='#5f5f5f')
    out.append(f'<div class="a help" style="left:{c(12)}px;top:{c(1156)}px;width:{c(33)}px;height:{c(33)}px">?</div>')


SHELL_CSS = r'''
@font-face{font-family:"Inter";src:url(fonts/inter-latin-opsz-normal.woff2) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1512px;height:945px;overflow:hidden}
body{background:#f3f3f3;font-family:"Inter",sans-serif;font-optical-sizing:auto;-webkit-font-smoothing:antialiased;position:relative;color:#1c1c1c}
.a{position:absolute;white-space:nowrap}
svg.a{overflow:visible}
.canvas{position:absolute;background:#fcfcfc;border:1px solid #ebebeb;border-radius:12px;box-shadow:0 1px 3px rgba(0,0,0,.035)}
.av{border-radius:50%;color:#fff;display:flex;align-items:center;justify-content:center;letter-spacing:-.02em}
.round{border-radius:50%;background:#fff;border:1px solid #ececec;box-shadow:0 1px 2px rgba(0,0,0,.05)}
.help{border-radius:50%;border:1px solid #dddddd;color:#555;font-size:12px;display:flex;align-items:center;justify-content:center}
'''


def write_page(path, title, body, css):
    page = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{title}</title>
<meta name="viewport" content="width=1512">
<style>{SHELL_CSS}{css}</style></head>
<body>
{body}
</body></html>
'''
    open(path, 'w', encoding='utf-8').write(page)
    print('wrote', path)

