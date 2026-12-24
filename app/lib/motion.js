const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export const viewportOnce = { once: true, margin: "-64px" };

export const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: EDITORIAL_EASE },
  },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.36, ease: EDITORIAL_EASE },
  },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.985 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.42, ease: EDITORIAL_EASE },
  },
};

export function stagger(staggerChildren = 0.06, delayChildren = 0) {
  return {
    hidden: {},
    show: { transition: { staggerChildren, delayChildren } },
  };
}

export const modalBackdrop = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.18, ease: EDITORIAL_EASE } },
  exit: { opacity: 0, transition: { duration: 0.14 } },
};

export const modalPanel = {
  hidden: { opacity: 0, scale: 0.98, y: 10 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.22, ease: EDITORIAL_EASE },
  },
  exit: { opacity: 0, scale: 0.985, y: 6, transition: { duration: 0.14 } },
};

export const drawerPanel = {
  hidden: { x: "100%" },
  show: { x: 0, transition: { duration: 0.22, ease: EDITORIAL_EASE } },
  exit: { x: "100%", transition: { duration: 0.16 } },
};
