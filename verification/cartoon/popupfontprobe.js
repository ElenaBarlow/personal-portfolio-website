(async () => {
  document.querySelector('.about-me-popup a')?.click();
  await new Promise((resolve) => setTimeout(resolve, 500));
  const pick = (selector) => {
    const el = document.querySelector(selector);
    return el ? getComputedStyle(el).fontFamily : null;
  };
  return {
    popupOpen: !!document.querySelector('.popup'),
    popupBody: pick('.popup'),
    popupQuote: pick('.popup-quote'),
    accordionButton: pick('.accordion-item-header'),
    accordionTitle: pick('.accordion-item-header-title'),
    closeButton: pick('.popup .close'),
    sendButton: pick('.send-button'),
    resetButton: pick('.reset-button')
  };
})()
