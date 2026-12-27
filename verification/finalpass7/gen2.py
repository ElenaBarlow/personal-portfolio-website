"""Direction B v2: true EB ligature. One spine; E's three arms extend straight,
then the outer ends curve around pairwise into B's two bowls. Counters are holes."""
import json

def spine(theme, x, ytop, ybot):
    """shared spine with elemental finish at the top"""
    if theme == 'fire':
        return (f'M{x} {ybot}V{ytop+8}C{x} {ytop+5} {x+1} {ytop+2} {x+3} {ytop-2}'
                f'C{x+3.8} {ytop+1} {x+5} {ytop+2} {x+6.5} {ytop+2}C{x+5.8} {ytop} {x+5.5} {ytop-3} {x+6} {ytop-6}'
                f'C{x+9} {ytop-2} {x+10} {ytop+3} {x+9} {ytop+8}V{ybot}Z')
    return (f'M{x} {ybot}V{ytop+6}C{x} {ytop} {x+2} {ytop-5} {x+7} {ytop-7}'
            f'C{x+11} {ytop-8.5} {x+15} {ytop-6.5} {x+16} {ytop-2.5}C{x+16.5} {ytop+0.5} {x+14.5} {ytop+2.5} {x+12.5} {ytop+2.5}'
            f'C{x+13.5} {ytop+1.5} {x+13.5} {ytop-0.5} {x+12.5} {ytop-1.5}C{x+11} {ytop-3} {x+8} {ytop-2} {x+7} {ytop+1}'
            f'C{x+6.5} {ytop+3} {x+6.5} {ytop+4} {x+6.5} {ytop+6}V{ybot}Z')

def dir_b(theme):
    # spine x8-17 (width 9 for boldness), bowls y10-56
    sp = spine(theme, 8, 10, 56)
    # right edge of spine x17. arms thickness 6.
    # upper bowl: top arm straight x17-38 at y10-16, curves right-down returning to spine at y30-36
    # lower bowl: mid arm y30-36, bottom arm y50-56
    outer = ('M17 10H36C47 10 55 16 55 23C55 30 47 36 36 36H17Z'
             'M17 36H37C49 36 57 42 57 46.5C57 51 49 56 37 56H17Z')
    counters = ('M23 16H35C42 16 48 19 48 23C48 27 42 30 35 30H23Z'
                'M23 42H36C43 42 50 43.5 50 46.5C50 49.5 43 50 36 50H23Z')
    return sp + ' ' + outer + ' ' + counters

dirs = json.load(open('dirs.json'))
for theme in ['fire', 'water']:
    dirs[f'b-{theme}'] = dir_b(theme)
json.dump(dirs, open('dirs.json','w'))

# render only b large for inspection
def svg(d, color, size):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 64 64" fill="{color}"><path fill-rule="evenodd" d="{d}"/></svg>'
cells = ''
for theme in ['fire','water']:
    color = '#e8590c' if theme == 'fire' else '#007a9c'
    bg = '#090403' if theme == 'fire' else '#eaf7fb'
    cells += f'<div class="cell" style="background:{bg}">{svg(dirs[f"b-{theme}"], color, 300)}</div>'
html = f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{{margin:0}}body{{background:#666;display:flex}}.cell{{padding:6px}}</style></head><body>{cells}</body></html>'
open('draft-b.html','w').write(html)
print('ok')
