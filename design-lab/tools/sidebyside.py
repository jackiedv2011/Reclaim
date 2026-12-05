# Annotated side-by-side crops: crop regions from several screenshots, scale to one height, add titles, red marker boxes and notes.
# Usage: py -3 tools/sidebyside.py spec.json out.png   (spec: {"height":420,"panels":[{"img","box":[x0,y0,x1,y1],"title","notes":[...],"marks":[{"box":[...],"text"}]}]})
import json
import sys

from PIL import Image, ImageDraw, ImageFont


def font(size, bold=False):
    for name in (['segoeuib.ttf', 'arialbd.ttf'] if bold else ['segoeui.ttf', 'arial.ttf']):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def wrap(d, text, f, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def panel(p, h):
    im = Image.open(p['img']).convert('RGB')
    x0, y0, x1, y1 = p['box']
    crop = im.crop((x0, y0, x1, y1))
    k = h / crop.height
    crop = crop.resize((max(1, round(crop.width * k)), h), Image.LANCZOS)
    d = ImageDraw.Draw(crop)
    red = (220, 20, 60)
    for m in p.get('marks', []):
        bx = [(m['box'][0] - x0) * k, (m['box'][1] - y0) * k, (m['box'][2] - x0) * k, (m['box'][3] - y0) * k]
        d.rectangle(bx, outline=red, width=3)
        if m.get('text'):
            f = font(15, True)
            tw = d.textlength(m['text'], font=f)
            tx, ty = bx[0], max(0, bx[1] - 22)
            d.rectangle([tx, ty, tx + tw + 8, ty + 20], fill=red)
            d.text((tx + 4, ty + 1), m['text'], font=f, fill='white')
    return crop


def build(spec, out):
    h, pad = spec.get('height', 420), 24
    crops = [panel(p, h) for p in spec['panels']]
    colw = [max(c.width, 300) for c in crops]
    tf, nf = font(19, True), font(15)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    notes = [sum((wrap(probe, '- ' + n, nf, w) for n in p.get('notes', [])), []) for p, w in zip(spec['panels'], colw)]
    nh = max(len(n) for n in notes) * 20 + 10
    W = sum(colw) + pad * (len(crops) + 1)
    top = 40 + (36 if spec.get('title') else 0)
    H = top + h + nh + pad
    img = Image.new('RGB', (W, H), (250, 250, 250))
    d = ImageDraw.Draw(img)
    if spec.get('title'):
        d.text((pad, 12), spec['title'], font=font(22, True), fill=(20, 20, 20))
    x = pad
    for c, w, p, nl in zip(crops, colw, spec['panels'], notes):
        d.text((x, top - 28), p['title'], font=tf, fill=(20, 20, 20))
        img.paste(c, (x, top))
        d.rectangle([x - 1, top - 1, x + c.width, top + h], outline=(200, 200, 200))
        for i, line in enumerate(nl):
            d.text((x, top + h + 8 + i * 20), line, font=nf, fill=(50, 50, 50))
        x += w + pad
    img.save(out)
    print(out, img.size)


if __name__ == '__main__':
    if sys.argv[1] == 'selftest':
        import os, tempfile
        t = tempfile.mkdtemp()
        Image.new('RGB', (200, 100), 'white').save(os.path.join(t, 'a.png'))
        spec = {'height': 50, 'panels': [{'img': os.path.join(t, 'a.png'), 'box': [0, 0, 200, 100], 'title': 'A', 'notes': ['n'], 'marks': [{'box': [10, 10, 50, 50], 'text': 'x'}]}]}
        build(spec, os.path.join(t, 'o.png'))
        assert Image.open(os.path.join(t, 'o.png')).width >= 300
        print('ok')
    else:
        build(json.load(open(sys.argv[1], encoding='utf-8')), sys.argv[2])
