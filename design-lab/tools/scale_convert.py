# Convert a 1.3333-read recreation to 1.2698: every CSS px and <svg> width/height -> round(v*1.05);
# font-size tokens rounded, their tracking re-fitted so ink width keeps the 1.05 ratio (Inter mean advance ~0.55em).
# usage: py -3 convert.py in.html out.html [keep-token ...]   (keep = tokens left as-is, e.g. fs-tick used inside a scaled SVG)
import re, sys
K, A = 1.05, 0.55
src, dst, keep = sys.argv[1], sys.argv[2], set(sys.argv[3:])
s = open(src, encoding='utf8').read()
root = re.search(r':root \{.*?\n\}', s, re.S).group(0)
fs = {m[1]: float(m[2]) for m in re.finditer(r'--fs-([\w-]+): *([\d.]+)px', root)}
TR_BASE = {'label': 'small', 'para': 'small'}


def r(v):
    n = round(v * K)
    return 1 if v == 1 else int(n)


def tr_new(name, old):
    base = name if name in fs else TR_BASE.get(name)
    if base is None or base in keep or 'fs-' + base in keep:
        return old
    ratio = fs[base] * K / r(fs[base])
    return ratio * (A + old) - A


new_root = re.sub(r'(--tr-([\w-]+): *)(-?[\d.]+)em',
                  lambda m: m[1] + ('%.3f' % tr_new(m[2], float(m[3]))).replace('0.', '.') + 'em', root)
s = s.replace(root, new_root)


def px(m):
    v = float(m[1])
    return f'{r(v)}px'


# px everywhere, except kept tokens
out = []
for line in s.split('\n'):
    segs = re.split(r'(--[\w-]+: *[^;]+;)', line)
    for i, seg in enumerate(segs):
        tok = re.match(r'--([\w-]+):', seg)
        if tok and tok[1] in keep:
            continue
        segs[i] = re.sub(r'(?<![\w.#-])(\d*\.?\d+)px', px, seg)
    out.append(''.join(segs))
s = '\n'.join(out)


def svg(m):
    tag = m[0]
    tag = re.sub(r'(\s(?:width|height)=")([\d.]+)"', lambda a: f'{a[1]}{r(float(a[2]))}"', tag)
    return tag


s = re.sub(r'<svg[^>]*>', svg, s)
assert s.count('1440px') == 0, 'viewport not converted'
open(dst, 'w', encoding='utf8').write(s)
print(new_root)
