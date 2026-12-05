# Payments-list measurements: row rules, pitch and header/footer positions in Mercury 01/03/05 and Stripe 09/12/15/32 (Mobbin, 1.333 img px per CSS px). Run from design-lab/.
import sys; sys.path.insert(0, "02-design-studies/evidence/review/scripts")
from rm import *
S = 1920 / 1440
def go(name, p, x0, x1, y0, y1, frac=0.7):
    a = load(LIB + p)[:1200]
    r = rules_y(a, x0, x1, y0, y1, delta=3, frac=frac)
    d = [round(r[i + 1] - r[i], 1) for i in range(len(r) - 1)]
    print(name, "rules img", r); print("   diffs img", d, "-> css", [round(v / S, 1) for v in d])
go("merc01", "mercury/01-transactions-table-banking-ai-category.jpg", 400, 1850, 250, 1199)
go("merc03", "mercury/03-books-transactions-drawer.jpg", 330, 1100, 630, 1199)
go("merc05", "mercury/05-transactions-grouped-by-merchant.jpg", 300, 1880, 230, 600)
go("str09", "stripe/09-payments-list-status-filters.jpg", 400, 1850, 250, 1199)
go("str12", "stripe/12-all-activity-ledger-table.jpg", 380, 1850, 250, 1100)
go("str15", "stripe/15-payouts-list.jpg", 380, 1850, 250, 1199)
go("str32", "stripe/32-payments-edit-columns-menu.jpg", 380, 1520, 300, 700)
