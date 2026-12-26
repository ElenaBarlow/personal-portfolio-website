(() => {
  const frames = [...document.querySelectorAll('.cartoon-frame')];
  const layerCounts = frames.map((frame) => frame.querySelectorAll('.cartoon-frame__layer').length);
  const nonOk = [];
  const animations = [];
  document.getAnimations().forEach((a) => {
    const cls = (a.effect?.target?.className?.baseVal || a.effect?.target?.className || '').toString();
    if (!cls.includes('cartoon-frame')) return;
    const props = (a.effect?.getKeyframes?.() || []).flatMap((k) => Object.keys(k)).filter((p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p));
    const bad = props.filter((p) => !['opacity', 'transform', 'translate', 'rotate', 'scale'].includes(p));
    if (bad.length && a.playState === 'running') nonOk.push({ name: a.animationName, bad, el: cls.slice(0, 70) });
    animations.push({ name: a.animationName, state: a.playState, props: [...new Set(props)] });
  });
  const running = animations.filter((a) => a.state === 'running');
  const firstProject = document.querySelector('.project-card');
  const margins = frames.map((frame, fi) => {
    const svg = frame.querySelector('.cartoon-frame__layer svg');
    const path = svg?.querySelector('mask path');
    if (!svg || !path) return null;
    const parts = svg.getAttribute('viewBox').split(' ').map(Number);
    const width = parts[2];
    const height = parts[3];
    const nums = (path.getAttribute('d').match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    const xs = [];
    const ys = [];
    for (let index = 0; index + 1 < nums.length; index += 2) {
      xs.push(nums[index]);
      ys.push(nums[index + 1]);
    }
    return {
      fi,
      variant: frame.className.match(/cartoon-frame--(\w+)/)?.[1],
      minX: Math.min(...xs),
      minY: Math.min(...ys),
      rightGap: width - Math.max(...xs),
      bottomGap: height - Math.max(...ys),
    };
  }).filter(Boolean);
  const standard = margins.filter((row) => row.variant === 'frame' || row.variant === 'orb');
  return {
    theme: document.documentElement.dataset.theme,
    frameCount: frames.length,
    allThreeLayers: layerCounts.every((count) => count === 3),
    layerCountSet: [...new Set(layerCounts)],
    hotLayerCountSet: [...new Set(frames.map((frame) => frame.querySelectorAll('.cartoon-frame__hot-core').length))],
    firstProject: firstProject ? {
      crests: firstProject.querySelectorAll('.cartoon-frame__crest-bob').length,
      ripples: firstProject.querySelectorAll('.cartoon-frame__ripple').length,
      droplets: firstProject.querySelectorAll('.cartoon-frame__droplet').length,
      highlightLayers: firstProject.querySelectorAll('.cartoon-frame__highlights').length,
      crestDelays: [...firstProject.querySelectorAll('.cartoon-frame__crest-bob')].slice(0, 10).map((el) => el.style.animationDelay),
      crestBobs: [...firstProject.querySelectorAll('.cartoon-frame__crest-bob')].slice(0, 10).map((el) => el.style.getPropertyValue('--crest-bob')),
    } : null,
    totals: {
      crests: document.querySelectorAll('.cartoon-frame__crest-bob').length,
      ripples: document.querySelectorAll('.cartoon-frame__ripple').length,
      droplets: document.querySelectorAll('.cartoon-frame__droplet').length,
      highlightLayers: document.querySelectorAll('.cartoon-frame__highlights').length,
    },
    runningCartoonAnimations: running.length,
    runningNames: [...new Set(running.map((a) => a.name))],
    nonOk,
    pausedHosts: document.querySelectorAll('.material-motion--paused').length,
    minStandardMargin: standard.length ? Math.min(...standard.flatMap((row) => [row.minX, row.minY, row.rightGap, row.bottomGap])) : null,
    dividerMargins: margins.filter((row) => row.variant === 'divider').slice(0, 8),
  };
})()
