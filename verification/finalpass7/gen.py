"""EB monogram directions. Each direction: one geometry per theme, differing only
in the elemental finish of the shared stroke. Grid 64x64."""
import json

FIRE = '#e8590c'
WATER = '#007a9c'

# ---------- Direction A: bilateral back-to-back ----------
# Shared central spine; mirrored E left, B right.
def dir_a(theme):
    # spine x29-35, y10-56
    # fire: spine top rises into two pointed tongues; water: spine top flows right into a crest
    if theme == 'fire':
        spine = 'M29 56V18C29 13 30 10 32 6C32.8 9 34 10 35.5 10C34.8 8 34.5 5 35 2C38 6 39 11 38 16V56Z'
    else:
        spine = 'M29 56V16C29 10 31 5 36 3C40 1.5 44 3 45 7C45.5 10 43.5 12.5 41 12.5C42.5 11 42.5 9 41 8C39.5 6.5 36.5 7 35.5 10C35 12 35 14 35 16V56Z'
    # mirrored E left: bars y10-16, y27-33, y50-56, from x29 left to x11
    e = 'M29 16H11V10H29Z M29 33H13V27H29Z M29 56H11V50H29Z'
    # B right: spine right edge x35; upper bowl y10-33, lower y33-56
    b = ('M35 10H42C48 10 53 14 53 19.5C53 25 48 29 42 29H35V23H41C44 23 46 21.5 46 19.5C46 17.5 44 16 41 16H35Z'
         'M35 33H43C50 33 55 37 55 44.5C55 52 50 56 43 56H35V50H42C46 50 48 48 48 44.5C48 41 46 39 42 39H35Z')
    return spine + ' ' + e + ' ' + b

# ---------- Direction B: in-line merged ----------
# One left spine; three straight arms extend right (E); curved bowls wrap the arms (B).
def dir_b(theme):
    if theme == 'fire':
        spine = 'M8 58V16C8 11 9 8 11 4C11.8 7 13 8 14.5 8C13.8 6 13.5 3 14 0C17 4 18 9 17 14V58Z'
    else:
        spine = 'M8 58V14C8 8 10 3 15 1C19 -0.5 23 1.5 24 5.5C24.5 8.5 22.5 11 20 11C21.5 9.5 21.5 7.5 20 6.5C18.5 5 15.5 6 14.5 9C14 11 14 12 14 14V58Z'
    # E arms: y14-20, y31-37, y52-58, x17 to x40
    e = 'M17 20H40V14H17Z M17 37H36V31H17Z M17 58H40V52H17Z'
    # B bowls wrapping: upper bowl around top+mid arms, lower around mid+bottom
    b = ('M17 14H34C44 14 52 19 52 25.5C52 32 44 37 34 37H17V31H33C39 31 45 29 45 25.5C45 22 39 20 33 20H17Z'
         'M17 37H35C46 37 54 42 54 47.5C54 53 46 58 35 58H17V52H34C41 52 47 50.5 47 47.5C47 44.5 41 43 34 43H17Z')
    return spine + ' ' + e + ' ' + b

# ---------- Direction C: continuous monoline ----------
# One constant-weight stroke (7u) draws E then flows into B, no lift.
def dir_c(theme):
    # monoline path: start top right of E, draw spine down with arms, continue into B bowls
    # simplified: stroke drawn as filled outline path — here use stroke attribute instead
    return None  # handled specially with stroke rendering

# ---------- Direction D: counterform ----------
# Solid B; E carved as negative-space horizontal slits inside the bowls.
def dir_d(theme):
    pass

out = {}
for theme in ['fire', 'water']:
    out[f'a-{theme}'] = dir_a(theme)
    out[f'b-{theme}'] = dir_b(theme)
print(json.dumps({k: bool(v) for k, v in out.items()}, indent=1))
open('dirs.json','w').write(json.dumps(out))
