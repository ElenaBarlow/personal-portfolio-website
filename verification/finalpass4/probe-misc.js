(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const out = {};
  // Project card images
  const cards = [...document.querySelectorAll('.project-card')];
  out.projectCards = cards.map((card) => {
    const box = card.querySelector('.card-image');
    const img = card.querySelector('.card-image__shot');
    const br = box.getBoundingClientRect();
    return { boxH: Math.round(br.height), imgNaturalH: img.naturalHeight, imgRenderedH: Math.round(img.getBoundingClientRect().height), complete: img.complete && img.naturalWidth > 0 };
  });
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  out.reduced = rm;
  // lit text
  const lits = [...document.querySelectorAll('.lit')];
  out.litCount = lits.length;
  out.litTexts = lits.map((l) => l.parentElement.textContent.trim().slice(0, 12));
  const anim = (el) => { const cs = getComputedStyle(el); return cs.animationName; };
  out.litAnimNames = { ch: anim(document.querySelector('.lit__ch')), band: anim(document.querySelector('.lit__band')), copy: anim(document.querySelector('.lit__copy')) };
  out.litRunning = document.getAnimations().filter((a) => a.effect?.target?.closest?.('.lit')).length;
  out.sheenDisplay = getComputedStyle(document.querySelector('.lit__sheen')).display;
  return out;
})()
