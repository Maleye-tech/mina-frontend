export const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Apparition douce quand l'élément entre à l'écran. i = rang (pour décaler). */
export const fadeUp = (i = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.7, delay: i * 0.08, ease },
});
