# Save enlarged crops of an image for close inspection. Usage: py -3 zoomcrop.py IMG OUTPREFIX ZOOM name:x0,y0,x1,y1 ...
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); z = float(sys.argv[3])
for spec in sys.argv[4:]:
    n, b = spec.split(':'); b = tuple(int(v) for v in b.split(','))
    c = im.crop(b); c.resize((int(c.width * z), int(c.height * z)), Image.LANCZOS).save(f'{sys.argv[2]}{n}.png')
