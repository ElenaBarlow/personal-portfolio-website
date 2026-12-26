export function observeMaterialMotion() {
  const elements = new Map();
  let pageHidden = document.hidden;

  const updateElement = (element) => {
    const isVisible = elements.get(element) !== false;
    element.classList.toggle('material-motion--paused', pageHidden || !isVisible);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      elements.set(entry.target, entry.isIntersecting);
      updateElement(entry.target);
    });
  });

  const scan = () => {
    document.querySelectorAll('.material-motion, .material-fx, .section-divider, .download-btn-container, .ambient-background, .theme-toggle, .lit').forEach((element) => {
      if (!elements.has(element)) {
        elements.set(element, false);
        observer.observe(element);
      }
    });

    elements.forEach((_, element) => {
      if (!element.isConnected) {
        observer.unobserve(element);
        elements.delete(element);
      }
    });
  };

  const updateVisibility = () => {
    pageHidden = document.hidden;
    elements.forEach((_, element) => updateElement(element));
  };

  const mutations = new MutationObserver(scan);
  scan();
  mutations.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('visibilitychange', updateVisibility);

  return () => {
    mutations.disconnect();
    observer.disconnect();
    document.removeEventListener('visibilitychange', updateVisibility);
  };
}
