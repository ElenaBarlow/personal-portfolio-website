import time, os
from PIL import ImageGrab
base = 'verification/patchapply'
# wait for fire-ready signal, grab tab strip, signal back
def wait(f, timeout=40):
    for _ in range(timeout * 5):
        if os.path.exists(f'{base}/{f}'):
            return True
        time.sleep(0.2)
    return False

if wait('tp-fire-ready'):
    time.sleep(1.0)
    im = ImageGrab.grab(bbox=(100, 100, 860, 142))
    im.save(f'{base}/shots/tab-fire.png')
    open(f'{base}/tp-grabbed-fire', 'w').write('1')
if wait('tp-water-ready'):
    time.sleep(1.0)
    im = ImageGrab.grab(bbox=(100, 100, 860, 142))
    im.save(f'{base}/shots/tab-water.png')
    open(f'{base}/tp-grabbed-water', 'w').write('1')
print('cap done')
