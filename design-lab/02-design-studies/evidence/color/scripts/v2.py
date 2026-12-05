# V2 render probes (renders are 2x: divide image px by 2 for CSS px)
import sys; sys.path.insert(0, sys.argv[1]); import pr; from pr import *
from colorprobe import load
def use2(f): pr.A=load(f,band=False); print('==',f)
use2('02-design-studies/v2-renders/v2-Findings.png')
PR('drawer left shadow y1400 (2x)',1960,1400,2100,1400,2); E('sidebar border',430,1400,450,1400); E('row line',800,380,800,420)
M('selected row',600,345,100,20); M('search fill',900,50,300,30); M('drawer',2400,1500,300,100)
use2('02-design-studies/v2-renders/v2-Vendor.png')
PR('popover bottom shadow x1100 (2x)',1100,575,1100,720,2); PR('popover left shadow y300',440,300,540,300,2)
use2('02-design-studies/v2-renders/v2-Main.png')
M('Start btn',2700,440,60,30); I('returned green',1570,215,230,55); I('kpi label',522,172,200,28); I('row secondary',1336,440,200,30)
