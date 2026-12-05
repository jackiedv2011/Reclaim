# RETIRED 2026-12-03: record of the traced build (measured image-px coordinates). index.html is now hand-written layout; this script only writes traced.html.
# Generates index.html for linear-19-project. Positions in REFERENCE IMAGE px (ref.png), converted by shell.K.
# Run: py -3 gen.py   (shell.py holds the shared Linear shell and helpers)
import os
from shell import *

shell()
# ================= SIDEBAR =================
AV(24, 25, 49, 50, 'AM', '#1f9d55', 10)
T(57, 31, 'AS Mobbin', 14, 500, '#1e1e1e')
I(152, 34, 162, 42, '<path d="M3 6l5 5 5-5"/>', col='#555', sw=1.6)
I(228, 30, 243, 45, SEARCH, col='#555', sw=1.5)
out.append(f'<div class="a round" style="left:{c(259)}px;top:{c(20)}px;width:{c(35)}px;height:{c(35)}px"></div>')
I(268, 29, 286, 47, COMPOSE, col='#333', sw=1.5)
nav = [(29, 88, 'Inbox', INBOX), (29, 124, 'My issues', MYISS)]
for x, cap, t, ic in nav:
    I(x, cap - 3, x + 15, cap + 12, ic, col=NAV)
    T(54, cap, t, 13, 400, NAV)
T(27, 183, 'Workspace', 12, 400, '#5a5a5a')
I(117, 185, 124, 191, '<path d="M3 5h10L8 12z" fill="currentColor"/>', col='#666', sw=0.5)
for cap, t, ic in [(219, 'Projects', CUBE), (257, 'Views', LAYERS), (294, 'More', DOTS)]:
    I(29, cap - 2, 44, cap + 13, ic, col=NAV)
    T(54, cap, t, 13, 400, NAV)
T(27, 353, 'Your teams', 12, 400, '#5a5a5a')
I(117, 355, 124, 361, '<path d="M3 5h10L8 12z" fill="currentColor"/>', col='#666', sw=0.5)
out.append(f'<div class="a teamdot" style="left:{c(28)}px;top:{c(388)}px;width:{c(15)}px;height:{c(15)}px"></div>')
T(54, 389, 'AS Mobbin', 13, 400, NAV)
I(150, 392, 157, 398, '<path d="M3 5h10L8 12z" fill="currentColor"/>', col='#666', sw=0.5)
for cap, t, ic in [(426, 'Issues', ISSUES), (463, 'Projects', CUBE), (500, 'Views', LAYERS)]:
    I(48, cap - 2, 63, cap + 13, ic, col=NAV)
    T(72, cap, t, 13, 400, NAV)
T(27, 566, 'Try', 12, 400, '#5a5a5a')
I(59, 568, 66, 574, '<path d="M3 5h10L8 12z" fill="currentColor"/>', col='#666', sw=0.5)
for cap, t, ic in [(604, 'Import issues', ISSUES), (642, 'Invite people', PLUS), (679, 'Connect GitHub', GH)]:
    I(29, cap - 2, 44, cap + 13, ic, col=NAV)
    T(54, cap, t, 13, 400, NAV)

# ================= HEADER + TABS =================
out.append(f'<div class="a" style="left:{c(311)}px;top:{c(66)}px;width:{c(1909 - 311)}px;height:1px;background:#ececec"></div>')
out.append(f'<div class="a teamdot" style="left:{c(337)}px;top:{c(31)}px;width:{c(16)}px;height:{c(16)}px"></div>')
T(367, 32, 'AS Mobbin', 13, 400, '#2a2a2a')
I(462, 33, 470, 42, CHEV, col='#666', sw=1.8)
out.append(f'<div class="a doc" style="left:{c(481)}px;top:{c(29)}px;width:{c(18)}px;height:{c(19)}px"></div>')
T(511, 32, 'User Insight &amp; Behavior Analytics Dashboard', 13, 400, '#2e2e2e')
I(881, 30, 898, 47, STAR, col='#444', sw=1.4)
I(922, 31, 938, 46, DOTS, col='#444')
I(1832, 30, 1848, 46, LINK, col='#555', sw=1.4)
I(1873, 30, 1889, 47, BELL, col='#555', sw=1.4)
tabs = [(320, 409, 'Overview', True), (424, 511, 'Updates', False), (520, 588, 'Issues', False), (600, 748, 'Tasks To Do!', False)]
for x0, x1, t, sel in tabs:
    out.append(f'<div class="a tab{" sel" if sel else ""}" style="left:{c(x0)}px;top:{c(76.5)}px;width:{c(x1 - x0)}px;height:{c(36)}px"></div>')
T(334, 88, 'Overview', 12, 500, '#1b1b1b')
T(438, 88, 'Updates', 12, 400, GREY)
T(534, 88, 'Issues', 12, 400, GREY)
I(614, 86, 634, 102, '<path d="M2 3l1.5 1.5L6 2M2 8l1.5 1.5L6 7M2 13l1.5 1.5L6 12M8.5 3.5H14M8.5 8.5H14M8.5 13.5H14"/>', col='#777', sw=1.1)
T(642, 88, 'Tasks To Do!', 12, 400, GREY)
I(763, 86, 779, 102, LAYERS + '<path d="M8 4v3M6.5 5.5h3"/>', col='#777', sw=1.3)
out.append(f'<div class="a round" style="left:{c(1820)}px;top:{c(77)}px;width:{c(36)}px;height:{c(36)}px"></div>')
I(1830, 87, 1846, 102, CHAT, col='#333', sw=1.4)
out.append(f'<div class="a" style="left:{c(1863)}px;top:{c(77)}px;width:{c(36)}px;height:{c(36)}px;border-radius:50%;background:#eeeeee"></div>')
I(1873, 87, 1889, 102, PANEL, col='#111', sw=1.5)

# ================= MAIN COLUMN =================
out.append(f'<div class="a doc big" style="left:{c(372)}px;top:{c(160)}px;width:{c(34)}px;height:{c(40)}px"></div>')
T(373, 224.5, 'User Insight &amp; Behavior Analytics Dashboard', 23, 570, '#111111', 28, '')
T(372, 270, 'Create an internal dashboard to track user behavior, popular UI patterns, and engagement metrics to inform', 15, 400, BODY, 24, 'letter-spacing:-0.0035em')
T(372, 298, 'product decisions.', 15, 400, BODY, 24, 'letter-spacing:-0.0035em')
T(372, 357, 'Properties', 13, 400, GREY)
out.append(f'<div class="a ipr" style="left:{c(485)}px;top:{c(355)}px;width:{c(15)}px;height:{c(15)}px"></div>')
T(514, 357, 'In Progress', 13, 450, PROP)
out.append(f'<div class="a urg" style="left:{c(624)}px;top:{c(354)}px;width:{c(18)}px;height:{c(18)}px">!</div>')
T(654, 357, 'Urgent', 13, 450, PROP)
AV(727, 352, 749, 374)
T(758, 357, EMAIL, 13, 450, PROP)
I(1015, 353, 1035, 372, CALIN, col='#444', sw=1.3)
T(1047, 357, 'Mar 30th', 13, 450, PROP)
I(1128, 356, 1142, 369, ARROW, col='#444', sw=1.4)
T(1154, 357, 'Apr 15th', 13, 450, PROP)
out.append(f'<div class="a teamdot" style="left:{c(487)}px;top:{c(393)}px;width:{c(15)}px;height:{c(15)}px"></div>')
T(513, 395, 'AS Mobbin', 13, 450, PROP)
out.append(f'<div class="a logo" style="left:{c(621)}px;top:{c(392)}px;width:{c(17)}px;height:{c(17)}px"></div>')
T(650, 395, '#new-channel', 13, 450, PROP)
I(785, 393, 802, 408, DOTS, col='#888')
T(372, 445, 'Resources', 13, 400, GREY)
I(484, 445, 500, 462, '<path d="M2 14h12M3 12l3.5-4 2.5 2 4.5-6"/>', col='#c0392b', sw=1.4)
T(509, 446, 'Product Document - User Insight &amp; Beha...', 13, 450, PROP)
I(864, 446, 880, 462, PLUS, col='#555', sw=1.4)


# outline "minimap" ticks left of the card (document headings), first one active
for i, (y, x0) in enumerate([(573, 315), (588, 315), (604, 318), (619, 320), (634, 320), (649, 320), (664, 320), (680, 315), (695, 318), (710, 318), (725, 318), (741, 317), (756, 318)]):
    B(x0, y, 325, y + 1, 'background:' + ('#555555' if i == 0 else '#a8a8a8'))

# latest update card (continues below the canvas edge)
out.append(f'<div class="a card" style="left:{c(351)}px;top:{c(493)}px;width:{c(1010)}px;height:{c(1153 - 493)}px;border-bottom:0;border-radius:8px 8px 0 0"></div>')
T(373, 514, 'Latest update', 13, 400, GREY)
I(490, 518, 500, 526, '<path d="M3 5h10L8 12z" fill="currentColor"/>', col='#666', sw=0.5)
I(1254, 514, 1271, 530, EDIT, col='#555', sw=1.4)
T(1280, 516, 'Update', 13, 400, GREY)
out.append(f'<div class="a" style="left:{c(371)}px;top:{c(553)}px;width:{c(22)}px;height:{c(22)}px;border-radius:50%;background:#dcefe2"></div>')
I(376, 557, 388, 570, PULSE, col='#3d9a5a', sw=1.8)
T(404, 560, 'On track', 13, 400, '#479159')
AV(485, 554, 507, 576)
T(519, 560, EMAIL, 13, 400, GREY)
T(767, 560, '3min ago', 13, 400, GREY)
T(373, 609.5, 'The start date and target date have been set, so please ensure everything is completed on time.', 15, 400, BODY, 24, 'letter-spacing:-0.0035em')
T(373, 661.5, 'Additionally, we’ve made significant progress in the Discovery &amp; Alignment phase. Great work, everyone—', 15, 400, BODY, 24, 'letter-spacing:-0.0035em')
T(373, 692.5, 'thank you for the effort!', 15, 400, BODY, 24, 'letter-spacing:-0.0035em')
B(374, 735, 376, 1088, 'background:#e2e2e2;border-radius:2px')
rows = [(746, 'Priority'), (782, 'Lead'), (818, 'Target date'), (853, 'Start date')]
for cap, t in rows:
    T(393, cap, t, 12, 400, GREY)
I(506, 746, 523, 760, '<path d="M2 8h2.2M6.9 8h2.2M11.8 8H14"/>', col='#777', sw=1.6)
T(534, 746, 'No priority', 12, 450, '#333')
I(620, 746, 635, 758, ARROW, col='#333', sw=1.9)
out.append(f'<div class="a urg" style="left:{c(647)}px;top:{c(743)}px;width:{c(18)}px;height:{c(18)}px">!</div>')
T(675, 746, 'Urgent', 12, 450, '#1e1e1e')
AV(505, 778, 523, 796)
T(533, 782, EMAIL + ' <span style="color:#666">assigned</span>', 12, 450, '#1e1e1e')
for cap, val in [(818, 'Apr 15th'), (853, 'Mar 30th')]:
    I(505, cap - 4, 524, cap + 13, CAL if val == 'Apr 15th' else CALIN, col='#333', sw=1.8)
    T(534, cap, 'Not set', 12, 400, '#666')
    I(594, cap, 610, cap + 12, ARROW, col='#333', sw=1.9)
    T(621, cap, val, 12, 450, '#1e1e1e')
T(393, 889, 'Progress since Mar 30', 12, 400, GREY)
ms = [(924, 'Discovery &amp; Alignment', '0% → 77%', 601, 'Apr 8', 699, True), (959, 'Metrics &amp; Data Definition', '0%', 616, 'Apr 9', 656, False),
      (995, 'UX Exploration &amp; Wireframing', '0%', 651, 'Apr 10', 691, False), (1030, 'UI Design &amp; Design System Integration', '0%', 715, 'Apr 14', 755, False),
      (1065, 'Prototype &amp; Usability Testing', '0%', 645, 'Apr 17', 685, False)]
for cap, name, pct, px, d, dx, yel in ms:
    I(394, cap - 2, 409, cap + 13, DIAM, col='#e0b818' if yel else '#b5b5b5', sw=2.3)
    T(421, cap, name, 12, 450, '#1c1c1c')
    T(px, cap, pct, 12, 450, '#3a3a3a')
    T(dx, cap, d, 12, 400, '#5f5f5f')
out.append(f'<div class="a" style="left:{c(373)}px;top:{c(1109)}px;width:{c(46)}px;height:{c(42)}px;border-radius:999px;border:1px solid #e6e6e6;background:#fff"></div>')
I(387, 1121, 404, 1137, BUBBLE, col='#333', sw=1.4)
I(439, 1121, 456, 1137, EMOJI, col='#444', sw=1.3)

# ================= RIGHT RAIL =================
out.append(f'<div class="a rail" style="left:{c(1400)}px;top:{c(116)}px;width:{c(1909 - 1400)}px;height:{c(1153 - 116)}px"><div class="a" style="left:{-c(1400)}px;top:{-c(116)}px;width:1512px;height:945px">')
out.append('@@RAIL@@')
out.append('</div></div>')

html_main = '\n'.join(out)
out.clear()

# card 1 (milestones; scrolled so its top is hidden)
out.append(f'<div class="a rcard" style="left:{c(1406)}px;top:{c(40)}px;width:{c(494)}px;height:{c(223 - 40)}px"></div>')
for cap, name, frac, fx, d, dx in [(122, 'UI Design &amp; Design System Integra...', '0% of 0', 1730, 'Apr 14', 1797), (172, 'Prototype &amp; Usability Testing', '0% of 0', 1673, 'Apr 17', 1798)]:
    I(1424, cap - 1, 1439, cap + 14, DIAM, col='#b5b5b5', sw=1.8)
    T(1454, cap, name, 13, 450, INK)
    T(fx, cap, frac, 13, 400, GREY)
    T(dx, cap, d, 13, 400, GREY)
    I(1857, cap - 5, 1873, cap + 9, DOTS, col='#444')
# card 2 progress
out.append(f'<div class="a rcard" style="left:{c(1406)}px;top:{c(233)}px;width:{c(494)}px;height:{c(792 - 233)}px"></div>')
T(1426, 253, 'Progress', 13, 400, GREY)
I(1508, 255, 1518, 263, '<path d="M3 5h10L8 12z" fill="currentColor"/>', col='#666', sw=0.5)
for x, t, col, nx, n in [(1422, 'Scope', '#a3a3a3', 1439, '16'), (1574, 'Started', '#f0bf00', 1590, '2'), (1726, 'Completed', '#5e6ad2', 1742, '11')]:
    B(x, 297, x + 7, 304, f'background:{col};border-radius:1px')
    T(x + 13, 296, t, 12, 400, GREY)
    T(nx, 321, n, 12, 400, INK, 16, 'font-variant-numeric:tabular-nums')
# chart drawn in image coordinates
out.append('''<svg class="a" style="left:0;top:0;width:1512px;height:945px" viewBox="0 0 1920 1200" fill="none">
<defs><linearGradient id="bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5e6ad2" stop-opacity=".28"/><stop offset="1" stop-color="#5e6ad2" stop-opacity=".02"/></linearGradient>
<linearGradient id="sf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".035"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<pattern id="hat" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 0v8" stroke="#f6c8c8" stroke-width="1.3"/></pattern></defs>
<path d="M1421 559 C1436 470 1445 395 1458 387 L1822 387 L1822 552 L1421 552Z" fill="url(#sf)"/>
<rect x="1822" y="387" width="50" height="165" fill="url(#hat)"/>
<g stroke="#e6e6e6" stroke-width="1.3"><path d="M1647 387v170M1672 387v170M1697 387v170M1797 387v170M1872 387v170"/></g>
<path d="M1421 559 C1436 470 1445 395 1458 387 L1822 387" stroke="#9a9a9a" stroke-width="2.4"/>
<path d="M1822 387v165" stroke="#ef6b6b" stroke-width="2"/>
<path d="M1458 387v170" stroke="#9a9a9a" stroke-width="1.2" stroke-dasharray="4 4"/>
<path d="M1421 559 L1458 438 L1458 552 Z" fill="url(#bf)"/>
<path d="M1421 559 L1458 418" stroke="#f0bf00" stroke-width="2"/>
<path d="M1421 559 L1458 438" stroke="#5e6ad2" stroke-width="2"/>
<rect x="1455" y="505" width="7" height="48" fill="#5e6ad2" opacity=".85"/>
<circle cx="1458" cy="418" r="5" fill="#f0bf00"/><circle cx="1458" cy="438" r="5" fill="#5e6ad2"/>
<g fill="#555"><path d="M1647 555l5 5-5 5-5-5zM1672 555l5 5-5 5-5-5zM1697 555l5 5-5 5-5-5zM1797 555l5 5-5 5-5-5zM1872 555l5 5-5 5-5-5z"/></g>
<path d="M1422 552v8" stroke="#777" stroke-width="1.5"/>
</svg>''')
out.append(f'<div class="a tip" style="left:{c(1417)}px;top:{c(561)}px;width:{c(120)}px;height:{c(29)}px"></div>')
T(1426, 569, 'Mar 31', 13, 400, INK)
B(1487, 566, 1487, 584, 'background:#e0e0e0')
I(1497, 568, 1511, 583, '<path d="M8 2L14.5 14H1.5z"/><path d="M8 2v12" />', col='#333', sw=1.5)
T(1514, 569, '11', 13, 400, INK)
T(1831, 569, 'Apr 17', 13, 400, GREY)
out.append(f'<div class="a seg sel" style="left:{c(1424)}px;top:{c(620)}px;width:{c(234)}px;height:{c(37)}px"></div>')
out.append(f'<div class="a seg" style="left:{c(1666)}px;top:{c(620)}px;width:{c(205)}px;height:{c(37)}px"></div>')
T(1504, 633, 'Assignees', 13, 500, '#2c2c2c')
T(1745, 633, 'Labels', 13, 400, GREY)
I(1433, 685, 1459, 708, NOASSIGN, col='#444', sw=1.4)
T(1468, 687, 'No assignee', 13, 400, GREY)
out.append(f'<svg class="a" style="left:{c(1741)}px;top:{c(686)}px;width:{c(21)}px;height:{c(21)}px" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.6" stroke="#e8e8e8" stroke-width="2"/><circle cx="10" cy="10" r="7.6" stroke="#5e6ad2" stroke-width="2" stroke-dasharray="32.5 47.8" transform="rotate(-90 10 10)"/></svg>')
T(1781, 689, '68% of 14', 13, 400, GREY)
AV(1435, 738, 1457, 760)
T(1468, 742, EMAIL, 13, 450, INK)
out.append(f'<svg class="a" style="left:{c(1741)}px;top:{c(739)}px;width:{c(21)}px;height:{c(21)}px" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.6" stroke="#5e6ad2" stroke-width="2"/></svg>')
T(1771, 742, '100% of 2', 13, 400, GREY)
# card 3 activity
out.append(f'<div class="a rcard" style="left:{c(1406)}px;top:{c(803)}px;width:{c(494)}px;height:{c(1144 - 803)}px"></div>')
T(1425, 822, 'Activity', 13, 400, GREY)
I(1496, 824, 1506, 832, '<path d="M3 5h10L8 12z" fill="currentColor"/>', col='#666', sw=0.5)
T(1835, 823, 'See all', 12, 400, GREY)
acts = [(857, 'posted an', 'update · Mar 31', 'pulse'), (915, 'set target date to Apr', '15th · Mar 30', CAL),
        (973, 'added themselves as a', 'member · Mar 30', PEOPLE), (1032, 'assigned themselves as a', 'lead · Mar 30', LEAD),
        (1089, 'changed priority from No', 'priority to Urgent · Mar 30', 'urg')]
for cap, rest, line2, ic in acts:
    iy = cap + 10
    if ic == 'pulse':
        out.append(f'<div class="a" style="left:{c(1422)}px;top:{c(iy - 3)}px;width:{c(20)}px;height:{c(20)}px;border-radius:50%;background:#dcefe2"></div>')
        I(1426, iy + 1, 1438, iy + 13, PULSE, col='#3d9a5a', sw=1.8)
    elif ic == 'urg':
        out.append(f'<div class="a urg" style="left:{c(1423)}px;top:{c(iy - 1)}px;width:{c(18)}px;height:{c(18)}px">!</div>')
    else:
        I(1422, iy - 2, 1442, iy + 17, ic, col='#333', sw=1.8)
    T(1453, cap, f'{EMAIL} <span style="color:#666">{rest}</span>', 12, 450, '#2e2e2e', 17)
    T(1453, cap + 22, line2, 12, 400, '#666', 17)
html_rail = '\n'.join(out)

CSS = '''
.teamdot{border-radius:50%;background:radial-gradient(circle at 40% 40%,#7fd0f3 0 30%,#29a9e1 31%);}
.doc{border-radius:2px;background:linear-gradient(#e9e9e9,#cfcfcf);box-shadow:inset 0 0 0 1px #d2d2d2}
.doc.big{border-radius:6px;background:#f1f1f1;box-shadow:none}
.doc.big::after{content:"";position:absolute;left:7px;top:7px;width:14px;height:17px;border-radius:2px;background:linear-gradient(#ececec,#bdbdbd);box-shadow:inset 0 0 0 1px #cbcbcb}
.tab{border-radius:999px;border:1px solid #efefef;background:#fff;box-shadow:0 1px 1px rgba(0,0,0,.05)}
.tab.sel{background:#f0f0f0;border-color:#e4e4e4}
.ipr{border-radius:50%;border:2px solid #d4b63a;background:conic-gradient(#d4b63a 0 50%,transparent 0)}
.urg{border-radius:3px;background:#eb6d37;color:#fff;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center}
.logo{border-radius:4px;background:#bdbdbd}
.card{border:1px solid #e8e8e8;border-radius:8px;background:#fcfcfc}
.rail{overflow:hidden}
.rcard{background:#fff;border:1px solid #efefef;border-radius:10px;box-shadow:0 1px 2px rgba(0,0,0,.03)}
.tip{background:#fff;border:1px solid #ececec;border-radius:6px;box-shadow:0 2px 6px rgba(0,0,0,.08)}
.seg{border-radius:999px;border:1px solid #ececec;background:#fff}
.seg.sel{background:#f0f0f0;border-color:#f0f0f0}
.main{position:absolute;left:0;top:0;width:1512px;height:945px}
'''
write_page(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'traced.html'), 'linear-19-project recreation', html_main.replace('@@RAIL@@', html_rail), CSS)
