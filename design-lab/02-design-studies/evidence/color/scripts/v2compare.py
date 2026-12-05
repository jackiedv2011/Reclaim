# Annotated side-by-side crops: V2 vs references at the same CSS scale (everything scaled to 1.333 px per CSS px).
import sys; from PIL import Image, ImageDraw, ImageFont
O='02-design-studies/evidence/color/v2-compare/'; R='01-reference-library/'; V='02-design-studies/v2-renders/'
F=ImageFont.truetype('arial.ttf',15); FB=ImageFont.truetype('arialbd.ttf',17)
def crop(path, css_box, scale):  # css_box in CSS px; scale = image px per CSS px
    im=Image.open(path).convert('RGB'); x,y,w,h=[round(v*scale) for v in css_box]
    c=im.crop((x,y,x+w,y+h)); return c.resize((round(css_box[2]*1.333),round(css_box[3]*1.333)),Image.LANCZOS)
def panel(items, out, title):
    pad=16; colw=[c.width for _,c,_ in items]; H=max(c.height for _,c,_ in items)
    notes_h=22*max(len(n) for _,_,n in items)+10
    im=Image.new('RGB',(sum(colw)+pad*(len(items)+1),H+notes_h+70),'#e9e9e9'); d=ImageDraw.Draw(im)
    d.text((pad,12),title,fill='#111',font=FB); x=pad
    for lab,c,notes in items:
        d.text((x,40),lab,fill='#111',font=FB); im.paste(c,(x,62)); d.rectangle([x-1,61,x+c.width,62+c.height],outline='#999')
        for i,n in enumerate(notes): d.text((x,62+H+8+i*22),n,fill='#b00020' if n.startswith('!') else '#222',font=F)
        x+=c.width+pad
    im.save(out)
panel([('V2 Findings (shell)',crop(V+'v2-Findings.png',(0,0,420,300),2),['sidebar #ffffff = canvas #ffffff','one hairline (#ececec, 1.18) is the only separation','nav active #f4f4f5 (zinc) under neutral text','! no temperature: pure grey, no brand tint']),
       ('Mercury 02',crop(R+'mercury/02-transactions-detail-drawer.jpg',(0,0,420,300),1.333),['sidebar #fbfcfe: 1.5% step + blue tint','hairline #f1f1f3 (1.10) only confirms it','nav active #f3f4f8 cool, text cool greys','temperature = brand indigo, everywhere']),
       ('Linear 01',crop(R+'linear/01-issue-list-backlog-light.jpg',(0,0,420,300),1.333),['frame #f3f3f3, inset canvas #fcfcfc','canvas radius 13 px, edge 1.10','the sidebar is the frame, not a column','menus #ffffff float above #fcfcfc'])],
      O+'01-shell-surfaces.png','Shell: how the sidebar is separated from the canvas')
panel([('V2 Findings (table)',crop(V+'v2-Findings.png',(260,125,560,190),2),['header ink #737373 = 4.7:1 (mid grey)','selected row #f4f4f5 (4.3% step), cool zinc','row lines .06 = #f0f0f0 (1.14)','! headers recede, body #171717: one jump']),
       ('Stripe 09 (table)',crop(R+'stripe/09-payments-list-status-filters.jpg',(236,140,560,190),1.333),['header ink #303744 = 12:1 navy','row lines #f1f2f6 (1.12)','status pills: pale fill + dark ink 5.4-7.1','text navy-black #141c26, not grey']),
       ('Attio 01 (table)',crop(R+'attio/01-companies-table.jpg',(233,90,560,190),1.333),['header ink #0c0d0f = 19.5:1','rank from icons + weight, not grey','grid lines #f3f3f5 (1.11)','colour spent on data chips only'])],
      O+'02-table-text-and-lines.png','Tables: text tiers and lines')
panel([('V2 Vendor (Ask popover)',crop(V+'v2-Vendor.png',(240,0,660,330),2),['shadow reaches >= 70 CSS px below','peak #d2d2d2-#d9d9d9 (15-18% dark)','border .1 + radius 12','! reads as a heavy card dropped on the page']),
       ('Mercury 09 (menu)',crop(R+'mercury/09-amount-filter-menu.jpg',(580,90,360,300),1.333),['shadow ~21 CSS px below, peak 7.5%','border #e5e5e7 (1.26) does the work','radius 15','float = stronger edge, short soft shadow']),
       ('Linear 06 (menu)',crop(R+'linear/06-custom-view-filter-menu.jpg',(950,150,310,300),1.333),['menu #ffffff on #fcfcfc canvas','shadow ~15 CSS px, peak ~3%','border #eeeeee (1.13), radius ~10-11','brightness alone lifts it'])],
      O+'03-floating-layers.png','Floating layers: shadow length and darkness')
panel([('V2 Findings (drawer edge)',crop(V+'v2-Findings.png',(960,0,200,260),2),['shadow -16px 0 40px -24px /.18','measured ~35 CSS px wide, peak 7%','plus border .08','! diffuse grey haze beside the table']),
       ('Mercury 02 (drawer edge)',crop(R+'mercury/02-transactions-detail-drawer.jpg',(1000,40,200,260),1.333),['edge #ebebeb + ~4.5 CSS px shadow','peak only 4%','radius 12.4, inset 8 px from the window','crisp: reads as a sheet, not a cloud'])],
      O+'04-drawer-edge.png','Drawers: crisp edge vs haze')
panel([('V2 Vendor (risk text)',crop(V+'v2-Vendor.png',(1000,600,420,180),2),['red #b3261e = Material 3 error','text only, no tint, no structure','amber #9a5800 similar','! status is just coloured words']),
       ('Ramp 28 (fraud verdict)',crop(R+'ramp/28-ai-bill-higher-risk-fraud.png',(240,150,600,160),2),['fill #fdf7f1, border #a8462b (5.9)','ink #993317 at 7.0 on the tint','box only for the one risk verdict','everything else stays neutral']),
       ('Stripe 09 (pills)',crop(R+'stripe/09-payments-list-status-filters.jpg',(320,240,280,300),1.333),['Succeeded #ebffe1 / #3a6229','Failed #fff5f7 / #8c374c','Incomplete #f7f7fb / #60666f','fill L 94-98%, ink L 27-40%'])],
      O+'05-status-colour.png','Status colour: words vs tinted structures')
print('ok')
