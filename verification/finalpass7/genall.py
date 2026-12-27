"""Four EB monogram directions, strict grid construction. 64x64. Round 2."""
import json

def spine_path(theme, x, w, ytop, ybot):
    if theme == 'fire':
        cx = x + w / 2
        return (f'M{x} {ybot}V{ytop + 10}L{cx - 0.5} {ytop + 5}L{cx + 1} {ytop}L{cx + 2.5} {ytop + 5}L{x + w} {ytop + 10}V{ybot}Z')
    return (f'M{x} {ybot}V{ytop + 8}C{x} {ytop + 2} {x + 2} {ytop - 2} {x + w + 2} {ytop - 2}'
            f'C{x + w + 7} {ytop - 2} {x + w + 9} {ytop + 2} {x + w + 8} {ytop + 5}'
            f'C{x + w + 7} {ytop + 7} {x + w + 4} {ytop + 7} {x + w + 3} {ytop + 5.5}'
            f'L{x + w} {ytop + 8}V{ybot}Z')

# A: bilateral back-to-back. central spine, mirrored E left, B right. aligned junctions.
def dir_a(theme):
    sp = spine_path(theme, 29, 7, 4, 56)
    # mirrored E bars: y12-18, y29-35, y50-56, reach x11 (middle shorter x15)
    e = 'M29 18H11V12H29Z M29 35H15V29H29Z M29 56H11V50H29Z'
    # B bowls: upper y12-35 junction at y29-35 shared alignment, lower y35-56 hmm
    # upper bowl y12-32, lower y32-56; junction bar y29-35 sits across both
    b_outer = 'M36 12H44C51 12 56 16 56 21.5C56 27 51 32 44 32H36Z M36 32H45C52 32 57 37 57 44C57 51 52 56 45 56H36Z'
    b_ctr = 'M36 18H43C46.5 18 49 19.6 49 21.5C49 23.4 46.5 26 43 26H36Z M36 38H44C47.5 38 50 40.2 50 44C50 47.8 47.5 50 44 50H36Z'
    return sp + ' ' + e + ' ' + b_outer + ' ' + b_ctr

# B: ligature. E skeleton (spine + 3 bold straight arms). B formed by two arc strokes
# joining the arm ends pairwise. Arms protrude into the arcs.
def dir_b(theme):
    sp = spine_path(theme, 8, 7, 4, 56)
    # arms y12-19, y28-35, y49-56: top/bottom reach x38, middle x32
    e = 'M15 19H38V12H15Z M15 35H32V28H15Z M15 56H38V49H15Z'
    # upper bowl: ring connecting top arm end (x38) around to middle arm end (x32)
    arc1 = ('M38 12C48 12 55 17 55 23.5C55 30 48 35 38 35H32V28H37C43 28 48 26.5 48 23.5C48 20.5 43 19 37 19H38Z')
    # lower bowl: ring connecting middle arm end (x32) around to bottom arm end (x38)
    arc2 = ('M32 28H34C45 28 57 34 57 44.5C57 52 49 56 38 56L38 49C44 49 50 48.5 50 44.5C50 40.5 42 35 33 35H32Z')
    return sp + ' ' + e + ' ' + arc1 + ' ' + arc2

# C: monoline continuous stroke, shares spine: one path traces spine + E arms + B bowls.
def dir_c(theme):
    # spine, three arms (arms extend right THROUGH the bowl curves), two bowl arcs.
    spine = 'M14 8V56'
    arms = 'M14 11H40M14 32H36M14 53H40'
    bowls = ('M14 8H30C40 8 47 14 47 20.5C47 27 40 32 30 32'
             'M14 32H31C42 32 50 38 50 44C50 50 42 56 31 56H14')
    finish = 'M40 11L44 5M42 11L47 7' if theme == 'fire' else 'M36 8C40 4 45 4 46 8'
    return {'stroke': spine + ' ' + arms + ' ' + bowls + ' ' + finish, 'w': 4.5, 'finish': theme}

# D: counterform solid B, E carved. Slits aligned to B structure lines.
def dir_d(theme):
    sp = spine_path(theme, 10, 12, 4, 56)
    # solid B with wide spine x10-22. bowls y14-34 / y34-56 aligned junction at y34.
    b_outer = 'M22 14H38C48 14 54 18 54 24C54 30 48 34 38 34H22Z M22 34H39C50 34 56 40 56 45.5C56 51 50 56 39 56H22Z'
    b_ctr = 'M28 20H37C43 20 47 21.7 47 24C47 26.3 43 28 37 28H28Z M28 40H38C45 40 49 42.3 49 45.5C49 48.7 45 50 38 50H28Z'
    # slits through spine AND extending into counters: gaps at y20-28 zone? cut y21-25 & y40-44 but only in spine zone x10-27
    # arms read: top y14-20, mid y28-40 hmm — simpler: two horizontal slits y22-26, y41-45 width x10-26
    slits = 'M10 21H30V26H10Z M10 41H30V46H10Z'
    return sp + ' ' + b_outer + ' ' + b_ctr + ' ' + slits

out = {}
for theme in ['fire', 'water']:
    out[f'a-{theme}'] = {'fill': dir_a(theme)}
    out[f'b-{theme}'] = {'fill': dir_b(theme)}
    out[f'c-{theme}'] = dir_c(theme)
    out[f'd-{theme}'] = {'fill': dir_d(theme)}
json.dump(out, open('dirs.json', 'w'))

cells = ''
for key in sorted(out):
    theme = key.split('-')[1]
    color = '#e8590c' if theme == 'fire' else '#007a9c'
    bg = '#090403' if theme == 'fire' else '#eaf7fb'
    spec = out[key]
    if 'fill' in spec:
        art = f'<svg width="280" height="280" viewBox="0 0 64 64" fill="{color}"><path fill-rule="evenodd" d="{spec["fill"]}"/></svg>'
    else:
        art = f'<svg width="280" height="280" viewBox="0 0 64 64" fill="none" stroke="{color}" stroke-width="{spec["w"]}" stroke-linecap="butt" stroke-linejoin="miter"><path d="{spec["stroke"]}"/></svg>'
    cells += f'<div class="cell" style="background:{bg}"><div class="lab">{key}</div>{art}</div>'
html = f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{{margin:0;box-sizing:border-box}}body{{background:#666;display:flex;flex-wrap:wrap;width:1300px}}.cell{{padding:6px}}.lab{{color:#ccc;font:12px sans-serif;background:#666;padding:2px}}</style></head><body>{cells}</body></html>'
open('draft-all.html', 'w').write(html)
print('ok')
