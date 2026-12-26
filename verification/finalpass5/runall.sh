#!/bin/bash
U=http://localhost:5173/
mkdir -p shots audits
for th in fire water; do
 for cfg in "1440 900" "390 844"; do
  set -- $cfg; W=$1; H=$2
  node behavior.mjs $U $th $W $H audits/behavior-$th-$W.json > /dev/null 2>&1
  node popupaudit.mjs $U $th $W $H audits/popup-$th-$W.json shots/popup > /dev/null 2>&1
  SLOW=0.2 LOCK=1 node tethercap.mjs $U shots/tether-raw $th $W $H About tether 0 > /dev/null 2>&1
  node ../finalpass4/hovercap.mjs $U shots $th $W $H ".about-cta" ".about-cta" cta -1,450 ".about-cta-wrap" > /dev/null 2>&1
  FOCUS=".about-cta" node ../half-2/shoot.mjs $U shots $th $W $H ctafocus=".about-cta" > /dev/null 2>&1
  node ../half-2/shoot.mjs $U shots $th $W $H nav=0 > /dev/null 2>&1
  CLICK=".hamburger-toggle" node ../half-2/shoot.mjs $U shots $th $W $H navopen=0 > /dev/null 2>&1
  node ../finalpass4/hovercap.mjs $U shots $th $W $H ".name-ul" ".name-ul" ash -1,450,800,1300 ".name-h1-name-li-flex" > /dev/null 2>&1
 done
done
node behavior.mjs $U fire 1440 900 audits/behavior-fire-1440-reduced.json reduced > /dev/null 2>&1
node behavior.mjs $U water 390 844 audits/behavior-water-390-reduced.json reduced > /dev/null 2>&1
echo done > shots/DONE
