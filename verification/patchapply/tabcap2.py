import time, os
from PIL import ImageGrab
base = 'verification/patchapply'
os.makedirs(f'{base}/frames', exist_ok=True)
for f in os.listdir(f'{base}/frames'):
    os.remove(f'{base}/frames/{f}')

def wait(f, timeout=40):
    for _ in range(timeout * 5):
        if os.path.exists(f'{base}/{f}'):
            return True
        time.sleep(0.2)
    return False

# burst capture the moment chrome is up until fire-grabbed
print('waiting for fire-ready')
if wait('tp-fire-ready'):
    t0 = time.time()
    n = 0
    # rapid burst for a few seconds right after ready
    while time.time() - t0 < 4:
        ImageGrab.grab(bbox=(100, 100, 860, 145)).save(f'{base}/frames/fire-{n:02d}.png')
        n += 1
        time.sleep(0.4)
    print('fire frames:', n)
    open(f'{base}/tp-grabbed-fire', 'w').write('1')
if wait('tp-water-ready'):
    t0 = time.time()
    n = 0
    while time.time() - t0 < 4:
        ImageGrab.grab(bbox=(100, 100, 860, 145)).save(f'{base}/frames/water-{n:02d}.png')
        n += 1
        time.sleep(0.4)
    print('water frames:', n)
    open(f'{base}/tp-grabbed-water', 'w').write('1')
print('cap done')
