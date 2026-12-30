(async () => {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const measure = (html, label) => {
    const host = document.createElement('div');
    host.innerHTML = html;
    document.body.innerHTML = '';
    document.body.appendChild(host);
    document.body.style.margin = '0';
    const match = document.querySelector('.match') || document.querySelector('.loading-bubble');
    const r = match.getBoundingClientRect();
    const vw = innerWidth, vh = innerHeight;
    return {
      label,
      rectCenterX: Math.round(r.x + r.width / 2),
      rectCenterY: Math.round(r.y + r.height / 2),
      viewportCenterX: Math.round(vw / 2),
      viewportCenterY: Math.round(vh / 2),
      offCenterX: Math.round((r.x + r.width / 2) - vw / 2),
      offCenterY: Math.round((r.y + r.height / 2) - vh / 2),
      rectW: Math.round(r.width), rectH: Math.round(r.height),
    };
  };
  const fire = measure('<div class="match-background"><div class="match"></div></div>', 'fire');
  const water = measure('<div class="bubble-background"><div class="loading-bubble"><div class="bubble-water"></div></div></div>', 'water');
  return { fire, water };
})()
