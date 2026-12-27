// Subtle sky motion: a few twinkling stars and an occasional shooting star.
// Everything sits behind the text, and stays off for visitors who prefer reduced motion.
const TWINKLING_STARS = 36;
const FIRST_SHOOTING_STAR = 5;          // seconds after the page opens
const SHOOTING_STAR_EVERY = [25, 45];   // seconds between shooting stars

const random = (min, max) => min + Math.random() * (max - min);

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const sky = document.createElement("div");
  sky.className = "sky";
  sky.setAttribute("aria-hidden", "true");
  document.body.append(sky);

  for (let i = 0; i < TWINKLING_STARS; i++) {
    const star = document.createElement("i");
    const size = random(1, 2.2);
    star.className = "twinkle";
    star.style.cssText = `left:${random(0, 100)}%; top:${random(0, 100)}%;
      width:${size}px; height:${size}px;
      animation-duration:${random(5, 10)}s; animation-delay:${-random(0, 10)}s`;
    sky.append(star);
  }

  const shoot = () => {
    if (!document.hidden) {
      const text = document.body.getBoundingClientRect();
      const toRight = Math.random() < 0.5;
      const roomy = text.left > 180;
      // Wide screens: fly outward, beside the text. Phones: stay near the bottom.
      const x = roomy ? (toRight ? text.right + 20 : text.left - 20)
                      : innerWidth * (toRight ? 0.3 : 0.7);
      const y = innerHeight * (roomy ? random(0.08, 0.6) : random(0.75, 0.85));
      const star = document.createElement("i");
      star.className = "shooting";
      star.style.cssText = `left:${x}px; top:${y}px; rotate:${toRight ? 25 : 155}deg`;
      star.addEventListener("animationend", () => star.remove());
      sky.append(star);
    }
    setTimeout(shoot, random(...SHOOTING_STAR_EVERY) * 1000);
  };
  setTimeout(shoot, FIRST_SHOOTING_STAR * 1000);
}
