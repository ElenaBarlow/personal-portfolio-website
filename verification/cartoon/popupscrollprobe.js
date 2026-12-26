(async () => {
  document.querySelector('.about-me-popup a').click();
  await new Promise((resolve) => setTimeout(resolve, 600));
  const popup = document.querySelector('.popup');
  const frame = popup?.querySelector('.cartoon-frame');
  if (!popup || !frame) return { error: 'missing popup or frame' };
  const before = frame.getBoundingClientRect().top;
  const scroller = popup.querySelector('.content');
  scroller.scrollTop = 500;
  await new Promise((resolve) => setTimeout(resolve, 250));
  const after = frame.getBoundingClientRect().top;
  return { before, after, delta: after - before, popupTop: popup.getBoundingClientRect().top, scrollTop: scroller.scrollTop, contentHeight: scroller.scrollHeight, contentClientHeight: scroller.clientHeight, frameHeight: frame.getBoundingClientRect().height, popupHeight: popup.getBoundingClientRect().height };
})()
