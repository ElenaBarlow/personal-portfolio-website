#!/bin/bash
U=http://localhost:5173/
CARD='.project-card:has(img[src*="cafe"])'
for th in fire water; do
 for cfg in "1440 900" "390 844"; do
  set -- $cfg; W=$1; H=$2
  node hovercap.mjs $U shots $th $W $H ".name-ul" ".name-ul" hero-hover -1,450,850 ".name-h1-name-li-flex" >/dev/null 2>&1
  node hovercap.mjs $U shots $th $W $H "$CARD" "$CARD" project-scroll -1,1200,2400,3600 "$CARD" >/dev/null 2>&1
  node hovercap.mjs $U shots $th $W $H ".skill-logo-name-flex" ".skill-logo-name-flex" skill-tile -1,900 ".skill-logo-name-flex" >/dev/null 2>&1
  node hovercap.mjs $U shots $th $W $H ".service-card" ".service-card" service-card -1,900 ".service-card" >/dev/null 2>&1
  node hovercap.mjs $U shots $th $W $H ".social-material" ".social-material" social -1,900 ".social-container" >/dev/null 2>&1
  node ../half-2/shoot.mjs $U shots $th $W $H nav=0 >/dev/null 2>&1
  node ../half-2/shoot.mjs $U shots $th $W $H headings="#skills .section-heading" >/dev/null 2>&1
  CLICK=".hamburger-toggle" node ../half-2/shoot.mjs $U shots $th $W $H navopen=0 >/dev/null 2>&1
 done
done
echo done > shots/DONE
