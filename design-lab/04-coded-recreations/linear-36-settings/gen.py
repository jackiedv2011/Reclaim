# RETIRED 2026-12-03: record of the traced build (measured image-px coordinates). index.html is now hand-written layout; this script only writes traced.html.
# Generates index.html for linear-36-settings. Positions in REFERENCE IMAGE px (ref.png), converted by shell.K.
# Reuses the Linear shell (frame, inset canvas, status bar, help button) and helpers from ../linear-19-project/shell.py.
# Run: py -3 gen.py
import os
import sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'linear-19-project'))
from shell import *  # noqa: E402,F403

NAV36, HEAD36, TITLE, DESC = '#474747', '#474747', '#040404', '#555555'

shell()

# ================= SETTINGS SIDEBAR =================
I(32, 33, 43, 45, '<path d="M10 3L5 8l5 5"/>', col='#4a4a4a', sw=1.6)
T(55, 31, 'Back to app', 13, 400, '#4a4a4a')
FLAME = '<path d="M8 1.8c.3 2.2 3.8 3.6 3.8 7.2A3.8 3.8 0 014.2 9c0-1.6.8-2.6 1.6-3.4.1 1.2.7 1.9 1.4 2.2C7 6 7.3 3.6 8 1.8z" fill="currentColor"/>'
TAG = '<path d="M2 5.5A1.5 1.5 0 013.5 4h7.3l3.2 4-3.2 4H3.5A1.5 1.5 0 012 10.5z"/><circle cx="6" cy="8" r="1" fill="currentColor"/>'
TPL = '<path d="M3 2.5h10a.5.5 0 01.5.5v6.5l-4 4H3a.5.5 0 01-.5-.5V3a.5.5 0 01.5-.5z"/><path d="M13.5 9.5h-4v4"/>'
STAT = '<path d="M8 1.5l5.6 3.2v6.6L8 14.5l-5.6-3.2V4.7z"/><path d="M8 4.5v7a3.5 3.5 0 000-7z" fill="currentColor"/>'
UPD = '<rect x="2" y="2" width="12" height="12" rx="2.5"/><path d="M4.5 10l2.2-2.5 1.8 1.6L11.5 6"/>'
SPARK = '<path d="M8 1.5v13M1.5 8h13M3.4 3.4l9.2 9.2M12.6 3.4l-9.2 9.2"/>'
INIT = '<path d="M3 14V8a5 5 0 0110 0v6"/><path d="M8 8l2.5 4.5h-5z" fill="currentColor"/>'
DOC = '<path d="M4 1.8h5l3.2 3.2v8.7a.5.5 0 01-.5.5H4a.5.5 0 01-.5-.5V2.3a.5.5 0 01.5-.5z"/><path d="M9 1.8V5h3.2"/>'
CREQ = '<rect x="2" y="2" width="7" height="12" rx="1"/><path d="M4 5h3M4 8h3M11 7h3M11 10h3M11 13h3"/>'
BOLT = '<path d="M9.5 1.5L3 9.5h5l-1.5 5L13 6.5H8z" fill="currentColor"/>'
ASKS = '<path d="M2 14L7 2h2l5 12" fill="currentColor"/><circle cx="12" cy="6" r="1.8" fill="currentColor"/>'
EMOJ = '<circle cx="8" cy="8" r="6.3" fill="currentColor"/><path d="M5.3 9.3c1.4 1.6 4 1.6 5.4 0" stroke="#fff"/><circle cx="5.8" cy="6.3" r=".9" fill="#fff" stroke="none"/><circle cx="10.2" cy="6.3" r=".9" fill="#fff" stroke="none"/>'
GRID = '<rect x="2" y="2" width="5" height="5" rx="1.5" fill="currentColor"/><rect x="9" y="2" width="5" height="5" rx="1.5" fill="currentColor"/><rect x="2" y="9" width="5" height="5" rx="1.5" fill="currentColor"/><rect x="9" y="9" width="5" height="5" rx="1.5" fill="currentColor"/>'
BLDG = '<path d="M3 14.5V2h10v12.5M1.5 14.5h13M5.5 4.5h1M9.5 4.5h1M5.5 7.5h1M9.5 7.5h1M5.5 10.5h1M9.5 10.5h1" stroke-width="1.6"/>'
TEAM = '<rect x="2" y="2" width="12" height="12" rx="2"/><circle cx="8" cy="7" r="2"/><path d="M4.5 12.5c.6-1.7 2-2.5 3.5-2.5s2.9.8 3.5 2.5"/>'
MEMB = '<circle cx="6" cy="5" r="2.3"/><path d="M1.8 13.5c.5-2.4 2.2-3.8 4.2-3.8s3.7 1.4 4.2 3.8"/><path d="M11 3.5a2.2 2.2 0 010 4.2M12 9.8c1.3.6 2.1 1.8 2.3 3.7"/>'
SHIELD = '<path d="M8 1.5l5.5 2v4.3c0 3.3-2.3 5.6-5.5 6.7-3.2-1.1-5.5-3.4-5.5-6.7V3.5z" fill="currentColor"/><path d="M5.6 8l1.7 1.7 3.2-3.2" stroke="#fff"/>'
API = '<path d="M5 4L1.5 8 5 12M11 4l3.5 4-3.5 4M9.5 2.5l-3 11"/>'
CARD = '<rect x="1.5" y="3" width="13" height="10" rx="2" fill="currentColor"/><path d="M1.5 6.5h13" stroke="#fff" stroke-width="1.6"/>'
SWAP = '<path d="M2.5 5h10M10 2.5L12.5 5 10 7.5M13.5 11h-10M6 8.5L3.5 11 6 13.5"/>'
side = [(69, 'SLAs', FLAME), (None, 'Projects', None), (154, 'Labels', TAG), (191, 'Templates', TPL), (227, 'Statuses', STAT), (264, 'Updates', UPD),
        (None, 'Features', None), (349, 'AI &amp; Agents', SPARK), (385, 'Initiatives', INIT), (422, 'Documents', DOC), (459, 'Customer requests', CREQ),
        (496, 'Pulse', BOLT), (533, 'Asks', ASKS), (569, 'Emojis', EMOJ), (606, 'Integrations', GRID),
        (None, 'Administration', None), (691, 'Workspace', BLDG), (728, 'Teams', TEAM), (764, 'Members', MEMB), (801, 'Security', SHIELD),
        (838, 'API', API), (875, 'Applications', GRID), (911, 'Billing', CARD), (948, 'Import &amp; export', SWAP)]
heads = {'Projects': 118, 'Features': 314, 'Administration': 655}
for cap, t, ic in side:
    if ic is None:
        T(28, heads[t] - 0.7, t, 13, 400, HEAD36)
        continue
    I(28, cap - 4.5, 47, cap + 14.5, ic, col=NAV36, sw=1.35)
    T(57, cap - 0.7, t, 13, 400, NAV36)
T(28, 996.5, 'Your teams', 13, 400, HEAD36)
B(16, 1058, 294, 1093, 'background:#e5e5e5;border-radius:6px')
out.append(f'<div class="a" style="left:{c(29)}px;top:{c(1031)}px;width:{c(17)}px;height:{c(17)}px;border-radius:4px;border:1.5px solid #d9459b;background:#fdf0f7"></div>')
I(31, 1033, 44, 1046, '<circle cx="8" cy="6.5" r="2.2"/><path d="M4 13c.7-1.8 2.2-2.6 4-2.6s3.3.8 4 2.6"/>', col='#d9459b', sw=1.6)
T(59, 1033, 'SLMobbin', 13, 400, NAV36)
out.append(f'<div class="a teamdot" style="left:{c(29)}px;top:{c(1067)}px;width:{c(17)}px;height:{c(17)}px"></div>')
T(59, 1069, 'AS Mobbin', 13, 400, '#3e3e3e')
I(152, 1067, 165, 1082, '<rect x="3" y="7" width="10" height="7.5" rx="1.5" fill="currentColor"/><path d="M5.2 7V5a2.8 2.8 0 015.6 0v2"/>', col='#9a9a9a', sw=1.8)
I(31, 1105, 44, 1118, PLUS, col=NAV36, sw=1.4)
T(57, 1106, 'Join or create a team', 13, 400, NAV36)
# trial pill next to the help button
out.append(f'<div class="a" style="left:{c(52)}px;top:{c(1156)}px;width:{c(200)}px;height:{c(33)}px;border-radius:999px;border:1px solid #d9d9d9"></div>')
out.append(f'<div class="a" style="left:{c(62)}px;top:{c(1164)}px;width:{c(17)}px;height:{c(17)}px;border-radius:50%;background:#3a3a3a;color:#fff;font-size:9px;font-weight:700;display:flex;align-items:center;justify-content:center">!</div>')
T(86, 1166, 'Business trial ends <span style="color:#929292;font-weight:400">28d</span>', 11, 500, '#141414')

# ================= CANVAS CONTENT (clipped to the canvas) =================
out.append(f'<div class="a" style="left:{c(311)}px;top:{c(11)}px;width:{c(1909 - 311)}px;height:{c(1153 - 11)}px;overflow:hidden;border-radius:11px">'
           f'<div class="a" style="left:{-c(311)}px;top:{-c(11)}px;width:1512px;height:945px">')
I(334, 34, 346, 48, '<path d="M10 3L5 8l5 5"/>', col='#4b4b4b', sw=1.6)
T(357, 35, 'Teams', 13, 400, '#4b4b4b')


def group(y0, y1, rules=()):
    B(703, y0, 1516, y1, 'background:#fff;border:1px solid #f0f0f0;border-radius:10px;box-shadow:0 1px 2px rgba(0,0,0,.03)')
    for y in rules:
        B(724, y, 1495, y, 'background:#f2f2f2')


def tile(y0, ic):
    B(724, y0, 765, y0 + 40, 'background:#eeeeee;border-radius:7px')
    I(736, y0 + 12, 753, y0 + 29, ic, col='#3c3c3c', sw=1.4)


def row(cap, title, desc, value=None, vx=None, chevron=True, icon=None, tx=781):
    if icon:
        tile(cap - 2, icon)
    T(tx, cap, title, 13, 450, TITLE)
    T(tx, cap + 24.5, desc, 12, 400, DESC)
    if value:
        T(vx, cap + 12, value, 12, 400, '#565656')
    if chevron:
        I(1478, cap + 11, 1492, cap + 24, '<path d="M6 3l5 5-5 5"/>', col='#3c3c3c', sw=1.6)


WF = '<path d="M3 4h6M3 8h4M3 12h6"/><circle cx="12" cy="4" r="1.6"/><circle cx="10" cy="8" r="1.6"/><circle cx="12" cy="12" r="1.6"/>'
TRI = '<circle cx="8" cy="8" r="6"/><path d="M5 8h6M6.5 6.2L4.7 8l1.8 1.8M9.5 6.2L11.3 8 9.5 9.8"/>'
CYC = '<circle cx="8" cy="8" r="6"/><path d="M7 5.6v4.8L10.5 8z" fill="currentColor"/>'
AGENT = '<path d="M13 8.5V3.5A1.5 1.5 0 0011.5 2h-8A1.5 1.5 0 002 3.5v8A1.5 1.5 0 003.5 13H8"/><path d="M8 7l6.5 2.4-2.8 1.2-1.2 2.8z" fill="currentColor"/>'
SUMM = '<path d="M3 2.5v9h6M5.5 5h7M5.5 8h4"/><path d="M11 9.5l2.5 2-2.5 2"/>'
# group 1 (scrolled; its top is above the canvas)
group(-80, 212, rules=(46, 129))
tile(-34, WF)
T(781, 11, 'Manage issue automations, git workflows and other workflows', 12, 400, DESC)
I(1478, -18, 1492, -5, '<path d="M6 3l5 5-5 5"/>', col='#3c3c3c', sw=1.6)
row(70, 'Triage', 'Streamline how you handle requests from outside your team', 'Off', 1438, icon=TRI)
row(153, 'Cycles', 'Focus your team over short, time-boxed windows', 'Every 4 weeks, 1 week cooldown', 1222, icon=CYC)
# AI
T(724, 281, 'AI', 15, 500, TITLE, 20)
group(323, 489, rules=(405,))
row(348, 'Agents', 'Add guidance for how agents should operate within this team', icon=AGENT)
row(430, 'Discussion summaries', 'Automatically generate summaries for issues and comments', icon=SUMM)
# Team hierarchy
T(724, 559, 'Team hierarchy', 15, 500, TITLE, 20)
T(724, 589, 'Teams can be nested to reflect your team structure and to share workflows and settings.', 13, 400, '#525252')
T(1424, 589, 'Docs', 13, 500, '#0b0b0b')
I(1466, 590, 1480, 604, '<path d="M4.5 11.5l7-7M6 4.5h5.5V10"/>', col='#111', sw=1.6)
group(630, 712)
T(725, 664, 'Parent team', 13, 450, TITLE)
B(1324, 652, 1495, 690, 'background:#fff;border:1px solid #e6e6e6;border-radius:999px;box-shadow:0 1px 1px rgba(0,0,0,.05)')
T(1339, 666, 'No parent team', 13, 450, '#202020')
I(1468, 666, 1482, 679, '<path d="M3.5 6l4.5 4.5L12.5 6"/>', col='#333', sw=1.6)
# Danger zone
T(724, 782, 'Danger zone', 15, 500, TITLE, 20)
group(823, 1072, rules=(906, 989))
for cap, t, d, act, ax in [(848, 'Leave team', 'Remove yourself as a member of this team', 'Leave team...', 1382),
                           (930, 'Retire team', 'Prevent creating and updating issues in this team while preserving all historical data', 'Retire...', 1427),
                           (1013, 'Delete team', 'Permanently delete this team and all its data, with a 30-day restoration window', 'Delete...', 1422)]:
    T(725, cap, t, 13, 450, TITLE)
    T(725, cap + 24.5, d, 12, 400, DESC)
    T(ax, cap + 11, act, 13, 450, '#181818')
out.append('</div></div>')

CSS = '''
.teamdot{border-radius:50%;background:radial-gradient(circle at 40% 40%,#7fd0f3 0 30%,#29a9e1 31%)}
'''
write_page(os.path.join(HERE, 'traced.html'), 'linear-36-settings recreation', '\n'.join(out), CSS)
