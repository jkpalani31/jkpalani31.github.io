// Subtle sky motion: a few twinkling stars and an occasional shooting star.
// The background is a real night sky, so the twinkling stars are real ones too.
// Everything sits behind the text, and stays off for visitors who prefer reduced motion.
const TWINKLING_STARS = 36;
const FIRST_SHOOTING_STAR = 5;          // seconds after the page opens
const SHOOTING_STAR_EVERY = [25, 45];   // seconds between shooting stars

// Positions in assets/stars.svg, brightest first
const SKY_WIDTH = 1920, SKY_HEIGHT = 1200;
const BRIGHT_STARS = [[1629,102],[574,407],[221,1001],[188,725],[1896,568],[469,745],[157,226],[1417,344],[227,233],[272,792],[425,549],[187,871],[166,873],[766,481],[504,352],[151,525],[957,98],[855,778],[90,974],[1123,711],[985,661],[762,577],[884,590],[992,408],[1493,347],[1018,448],[207,865],[1055,414],[1554,787],[1268,681],[1221,267],[1514,443],[1311,816],[681,963],[102,1128],[882,808],[433,413],[956,415],[517,549],[1889,534],[159,938],[261,965],[106,1184],[1135,856],[638,632],[622,716],[1674,1139],[1485,239],[249,498],[667,550],[1680,965],[808,457],[1305,641],[1541,938],[343,604],[465,1149],[863,661],[728,488],[580,445],[1713,320],[231,423],[1230,102],[554,462],[381,836],[1494,524],[1019,219],[1144,219],[1697,195],[1433,1186],[1053,704],[187,1124],[267,516],[761,600],[219,905],[923,377],[93,544],[598,23],[267,732],[1203,352],[484,761],[544,827],[1389,843],[1254,236],[893,719],[1005,437],[1002,1155],[733,982],[118,352],[1114,309],[1313,705],[1756,472],[1697,165],[1497,863],[524,1108],[501,725],[61,1059],[1167,48],[1150,1131],[106,254],[52,410],[217,977],[30,1197],[934,531],[314,328],[955,1131],[763,723],[630,894],[1215,540],[618,715],[937,867],[1706,616],[1468,958],[506,773],[370,850],[1794,451],[1027,474],[1702,1140],[560,469],[1313,958],[1811,0],[344,885],[26,1034],[1910,611],[628,718],[558,1110],[593,285],[1397,392],[626,885],[1418,1074],[1429,457],[871,1156],[1226,440],[1419,176],[8,1159],[169,886],[1688,606],[702,536],[1408,651],[507,749],[836,440],[1864,957],[185,287],[772,539],[1406,146],[1436,285],[1138,524],[849,1000],[1812,40],[661,637],[1191,134],[485,760],[1916,139],[1495,968],[1010,631],[324,1129],[627,715],[884,824],[1586,331],[674,1121],[513,898]];

const random = (min, max) => min + Math.random() * (max - min);

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const sky = document.createElement("div");
  sky.className = "sky";
  sky.setAttribute("aria-hidden", "true");
  document.body.append(sky);

  // Twinkle the brightest stars on screen, lined up with the background picture.
  const placeStars = () => {
    const width = sky.clientWidth, height = sky.clientHeight;
    const scale = Math.max(width / SKY_WIDTH, height / SKY_HEIGHT);
    const onScreen = BRIGHT_STARS
      .map(([x, y]) => [width / 2 + (x - SKY_WIDTH / 2) * scale, height / 2 + (y - SKY_HEIGHT / 2) * scale])
      .filter(([x, y]) => x > 0 && x < width && y > 0 && y < height)
      .slice(0, TWINKLING_STARS);
    while (twinkles.length < onScreen.length) {
      const star = document.createElement("i");
      const size = 2.2 - 1.2 * twinkles.length / TWINKLING_STARS;   // brightest first
      star.className = "twinkle";
      star.style.cssText = `width:${size}px; height:${size}px; translate:-50% -50%;
        animation-duration:${random(5, 10)}s; animation-delay:${-random(0, 10)}s`;
      twinkles.push(star);
      sky.append(star);
    }
    twinkles.forEach((star, i) => {
      star.hidden = i >= onScreen.length;
      if (!star.hidden) [star.style.left, star.style.top] = onScreen[i].map((value) => `${value}px`);
    });
  };
  const twinkles = [];
  new ResizeObserver(placeStars).observe(sky);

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

// Easter egg: tap the name on the home page 10 times in a row to see the constellations.
const TAPS_NEEDED = 10;
const TAP_GAP = 1000;         // longest pause between taps, in milliseconds
const nameHeading = document.querySelector(".brand");

if (nameHeading) {
  const page = document.documentElement;
  let taps = 0, lastTap = 0, openedAt = 0;

  // Rapid clicks would otherwise select the text
  nameHeading.addEventListener("mousedown", (event) => { if (event.detail > 1) event.preventDefault(); });

  nameHeading.addEventListener("click", (event) => {
    if (event.target.closest("a") || page.classList.contains("stargazing")) return;
    taps = event.timeStamp - lastTap < TAP_GAP ? taps + 1 : 1;
    lastTap = event.timeStamp;
    if (taps < TAPS_NEEDED) return;
    taps = 0;
    openedAt = event.timeStamp;
    if (!document.querySelector(".chart")) {
      const chart = document.createElement("div");
      chart.className = "chart";
      document.body.append(chart);
      chart.offsetWidth;      // lets the first fade-in play
    }
    page.classList.add("stargazing");
  });

  const close = () => page.classList.remove("stargazing");
  document.addEventListener("click", (event) => {
    if (event.timeStamp - openedAt > 1500) close();   // ignore extra taps right after it opens
  });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
}
