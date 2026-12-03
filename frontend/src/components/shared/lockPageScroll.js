let lockCount = 0;
let restorePage = null;

export function lockPageScroll() {
  if (lockCount++ === 0) {
    const scrollY = window.scrollY;
    document.documentElement.classList.add("page-scroll-locked");
    const bodyStyle = document.body.style;
    const previousBody = { position: bodyStyle.position, top: bodyStyle.top, width: bodyStyle.width, overflow: bodyStyle.overflow };
    bodyStyle.position = "fixed";
    bodyStyle.top = `-${scrollY}px`;
    bodyStyle.width = `${document.documentElement.clientWidth}px`;
    bodyStyle.overflow = "hidden";
    restorePage = () => {
      Object.assign(bodyStyle, previousBody);
      const root = document.documentElement;
      root.classList.remove("page-scroll-locked");
      const previousScrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, scrollY);
      root.style.scrollBehavior = previousScrollBehavior;
    };
  }

  return () => {
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      restorePage?.();
      restorePage = null;
    }
  };
}
