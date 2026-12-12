"""Resize the approved transparent brand asset for native iOS startup screens and PWA icons.
Run from the project root with Pillow installed. No logo redesign or recolouring.
"""
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent.parent
logo = Image.open(root / 'public/logo-transparent.png').convert('RGBA')
logo = logo.crop(logo.getchannel('A').getbbox())
background = '#F7F7F5'
font_path = '/System/Library/Fonts/Supplemental/Arial.ttf'
sizes = [(320,568,2),(375,667,2),(414,736,3),(375,812,3),(390,844,3),(393,852,3),(402,874,3),(414,896,2),(414,896,3),(420,912,3),(428,926,3),(430,932,3),(440,956,3),(768,1024,2),(810,1080,2),(820,1180,2),(834,1194,2),(834,1210,2),(1024,1366,2),(1032,1376,2)]
entries = []
for width, height, scale in sizes:
    for orientation in ['portrait', 'landscape']:
        w,h = (width,height) if orientation == 'portrait' else (height,width)
        image = Image.new('RGB',(w*scale,h*scale),background)
        brand = logo.copy()
        brand.thumbnail((int(min(w,h)*.55)*scale, int(min(w,h)*.40)*scale),Image.Resampling.LANCZOS)
        x,y=(image.width-brand.width)//2,(image.height-brand.height)//2-16*scale
        image.paste(brand,(x,y),brand)
        draw=ImageDraw.Draw(image)
        line_y=y+brand.height+30*scale
        draw.line([(image.width//2-20*scale,line_y),(image.width//2+20*scale,line_y)],fill='#A58A60',width=scale)
        try: font=ImageFont.truetype(font_path,9*scale)
        except OSError: font=ImageFont.load_default(size=9*scale)
        draw.text((image.width//2,line_y+23*scale),'THE TAILORING WORKSPACE',font=font,fill='#8B7959',anchor='mt')
        filename=f'ios-{width}x{height}-{scale}x-{orientation}.png'
        image.save(root / 'public/splash' / filename,optimize=True)
        entries.append({'url':'/splash/'+filename,'media':f'(device-width: {width}px) and (device-height: {height}px) and (-webkit-device-pixel-ratio: {scale}) and (orientation: {orientation})'})
(root / 'lib/startup-images.json').write_text(json.dumps(entries,indent=2)+'\n')
for size,name in [(192,'icon-192'),(512,'icon-512'),(180,'apple-touch-icon'),(512,'maskable-512')]:
    image=Image.new('RGB',(size,size),background)
    brand=logo.copy()
    brand.thumbnail((int(size*.70),int(size*.62)),Image.Resampling.LANCZOS)
    image.paste(brand,((size-brand.width)//2,(size-brand.height)//2),brand)
    image.save(root / 'public/icons' / (name+'.png'),optimize=True)
print(f'Generated {len(entries)} startup images and 4 installation icons.')
