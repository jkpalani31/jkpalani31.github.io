// Interactive version of the proof behind the logo.
// Left: the tilted square (area c²). Right: the same five pieces as b² + a².
// Units: the long side c is always 17. The starting triangle is 8-15-17. y points down.
const C = 17;
const SNAP = 4;               // how close a piece must be dropped to click into place
const START_ANGLE = Math.asin(8 / 17);

const stage = document.querySelector(".stage");
const stepText = document.querySelector(".step");
const nextButton = document.querySelector(".next");
const resetButton = document.querySelector(".reset");
const shape = document.querySelector(".shape");
const slider = shape.querySelector("input");
const phone = matchMedia("(max-width: 600px)");

const make = (name, attributes, parent, text = "") => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const key in attributes) node.setAttribute(key, attributes[key]);
  node.textContent = text;
  parent.append(node);
  return node;
};

stage.innerHTML = `<defs>
  <linearGradient id="dusk" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7a58cf"/><stop offset="1" stop-color="#2c2470"/></linearGradient>
  <linearGradient id="night" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3c62b8"/><stop offset="1" stop-color="#1a2260"/></linearGradient>
  <linearGradient id="teal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4cc4c0"/><stop offset="1" stop-color="#1f5f88"/></linearGradient>
  <pattern id="dust" width="6.3" height="5.7" patternUnits="userSpaceOnUse"><g fill="white">
    <circle cx="1.1" cy="1.4" r=".09" opacity=".8"/><circle cx="3.9" cy=".7" r=".05" opacity=".6"/>
    <circle cx="5.3" cy="3.1" r=".08" opacity=".7"/><circle cx="2.6" cy="3.9" r=".05" opacity=".8"/>
    <circle cx=".6" cy="4.9" r=".06" opacity=".5"/><circle cx="4.3" cy="5.1" r=".04" opacity=".9"/></g></pattern>
</defs>`;

let a, b, d;                  // short leg, long leg, and b - a
const setAngle = (angle) => { a = C * Math.sin(angle); b = C * Math.cos(angle); d = b - a; };

// Side by side on wide screens, stacked on phones.
// left: middle of the tilted square. right: middle of the bottom edge of the other shape.
let left, right, box;
function setLayout() {
  if (phone.matches) {
    left = [0, 0]; right = [0, 36]; box = [-14, -13.5, 28, 55.5];
  } else {
    left = [-14, 0]; right = [14, 11.5]; box = [-27.5, -13.5, 55, 31.5];
  }
  stage.setAttribute("viewBox", box.join(" "));
}

// Each piece is drawn around its own right-angle corner (the square: its top left).
// "from" is measured from the middle of the tilted square,
// "to" from the bottom left corner of the shape on the right.
const pieces = [
  { name: "Top triangle", fill: "dusk", points: () => [[0, 0], [0, -a], [b, 0]],
    from: () => [-d / 2, -d / 2], to: () => [a, 0] },
  { name: "Right triangle", fill: "night", points: () => [[0, 0], [a, 0], [0, b]],
    from: () => [d / 2, -d / 2], to: () => [0, -b] },
  { name: "Bottom triangle", fill: "dusk", points: () => [[0, 0], [0, a], [-b, 0]],
    from: () => [d / 2, d / 2], to: () => [a + b, -a] },
  { name: "Left triangle", fill: "night", points: () => [[0, 0], [-a, 0], [0, -b]],
    from: () => [-d / 2, d / 2], to: () => [a, 0] },
  { name: "Small square", fill: "teal", points: () => [[0, 0], [d, 0], [d, d], [0, d]],
    from: () => [-d / 2, -d / 2], to: () => [a, -b] },
];
const start = (piece) => { const [x, y] = piece.from(); return [left[0] + x, left[1] + y]; };
const goal = (piece) => { const [x, y] = piece.to(); return [right[0] - (a + b) / 2 + x, right[1] + y]; };

const outlines = make("g", {}, stage);
const copies = make("g", { class: "reveal" }, stage);   // refills the left shape at the end
const pieceLayer = make("g", {}, stage);
const notes = make("g", {}, stage);
const ending = make("g", { class: "reveal" }, stage);

const drawPiece = (piece, parent) => {
  const group = make("g", {}, parent);
  const parts = [make("polygon", { class: "body", fill: `url(#${piece.fill})` }, group),
                 make("polygon", { class: "stars", fill: "url(#dust)" }, group)];
  const label = piece.fill === "teal" ? make("text", { "font-size": 1.6, "font-style": "italic" }, group, "b − a") : null;
  return { group, parts, label };
};
for (const piece of pieces) {
  piece.hole = make("polygon", { class: "slot" }, outlines);
  piece.slot = make("polygon", { class: "slot" }, outlines);
  piece.copy = drawPiece(piece, copies);
  piece.copy.group.setAttribute("class", "piece copy");
  piece.main = drawPiece(piece, pieceLayer);
  piece.node = piece.main.group;
  piece.node.setAttribute("class", "piece");
  piece.node.setAttribute("role", "button");
  piece.node.setAttribute("aria-label", `Move the ${piece.name.toLowerCase()}`);
}

const side = { "font-size": 1.7, "font-style": "italic" };
const sideA = make("text", side, notes, "a");
const sideB = make("text", side, notes, "b");
const sideC = make("text", side, notes, "c");
const captionLeft = make("text", { "font-size": 1.5 }, notes, "Tilted square: area c²");
const captionRight = make("text", { "font-size": 1.5 }, notes);
const divider = make("line", { class: "divider" }, ending);
const baseA = make("text", side, ending, "a");
const baseB = make("text", side, ending, "b");

const isDone = () => pieces.every((piece) => piece.placed);
const at = (node, x, y) => { node.setAttribute("x", x); node.setAttribute("y", y); };
const shifted = (points, [x, y]) => points.map(([px, py]) => [px + x, py + y]).join(" ");
const slide = (node, [x, y]) => { node.style.transform = `translate(${x}px, ${y}px)`; };
const moveTo = (piece, position) => { piece.position = position; slide(piece.node, position); };

function draw() {
  const done = isDone();
  for (const piece of pieces) {
    const points = piece.points();
    for (const { parts, label } of [piece.main, piece.copy]) {
      for (const part of parts) part.setAttribute("points", points.join(" "));
      if (label) {
        at(label, d / 2, d / 2 + 0.5);
        label.style.display = d > 5 ? "" : "none";
      }
    }
    piece.hole.setAttribute("points", shifted(points, start(piece)));
    piece.slot.setAttribute("points", shifted(points, goal(piece)));
    slide(piece.copy.group, start(piece));
    if (piece.placed) moveTo(piece, goal(piece));
    else if (!piece.loose) moveTo(piece, start(piece));
    piece.node.classList.toggle("movable", !piece.placed);
    piece.node.setAttribute("tabindex", piece.placed ? -1 : 0);
    piece.node.setAttribute("aria-disabled", piece.placed);
  }

  const [x, y] = left;
  at(sideA, x + d / 2 + a * 0.42, y - d / 2 + 1.6);
  at(sideB, x + d / 2 + 0.95, y - d / 2 + b * 0.55);
  at(sideC, x + a / 2 + 1.5 * a / C, y - b / 2 - 1.5 * b / C + 0.5);
  at(captionLeft, x, phone.matches ? 14.8 : 16.6);
  at(captionRight, right[0], right[1] + 5.1);
  captionRight.textContent = done ? "Same pieces: area b² + a²" : "Same area, new shape";

  const corner = right[0] - (a + b) / 2, base = right[1];
  at(baseB, corner + b / 2, base + 2);
  at(baseA, corner + b + a / 2, base + 2);
  for (const [key, value] of Object.entries({ x1: corner + b, x2: corner + b, y1: base - a, y2: base })) divider.setAttribute(key, value);

  for (const group of [copies, ending]) group.toggleAttribute("data-off", !done);
  if (done) {
    const a2 = (a * a).toFixed(1), b2 = (C * C - a2).toFixed(1);
    stepText.textContent = `Behold! b² + a² = c². For this triangle, ${b2} + ${a2} = ${C * C}.`.replaceAll(".0 ", " ");
  } else {
    stepText.textContent = `Drag the five pieces ${phone.matches ? "down" : "across"} to build the other shape.`;
  }
  nextButton.hidden = done;
  shape.hidden = !done;
}

function place(piece) {
  piece.placed = true;
  piece.loose = false;
  draw();
}

function reset() {
  setAngle(START_ANGLE);
  slider.value = START_ANGLE * 180 / Math.PI;
  for (const piece of pieces) piece.placed = piece.loose = false;
  draw();
}

const pointer = (event) => {
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(stage.getScreenCTM().inverse());
  return [point.x, point.y];
};
const keepInside = (value, low, size) => Math.max(low, Math.min(low + size, value));

for (const piece of pieces) {
  let grab = null;
  piece.node.addEventListener("pointerdown", (event) => {
    if (piece.placed || event.button) return;
    event.preventDefault();
    const [x, y] = pointer(event);
    grab = [x - piece.position[0], y - piece.position[1]];
    piece.loose = true;
    pieceLayer.append(piece.node);
    piece.node.setPointerCapture(event.pointerId);
    piece.node.classList.add("dragging");
  });
  piece.node.addEventListener("pointermove", (event) => {
    if (!grab) return;
    const [x, y] = pointer(event);
    moveTo(piece, [keepInside(x - grab[0], box[0], box[2]), keepInside(y - grab[1], box[1], box[3])]);
  });
  const drop = () => {
    if (!grab) return;
    grab = null;
    piece.node.classList.remove("dragging");
    const near = ([x, y]) => Math.hypot(piece.position[0] - x, piece.position[1] - y) < SNAP;
    if (near(goal(piece))) place(piece);
    else if (near(start(piece))) { piece.loose = false; draw(); }
  };
  piece.node.addEventListener("pointerup", drop);
  piece.node.addEventListener("pointercancel", drop);
  piece.node.addEventListener("keydown", (event) => {
    if ((event.key !== "Enter" && event.key !== " ") || piece.placed) return;
    event.preventDefault();
    place(piece);
    (pieces.find((other) => !other.placed)?.node ?? resetButton).focus();
  });
}

nextButton.addEventListener("click", () => {
  pieces.forEach((piece) => { piece.placed = true; piece.loose = false; });
  draw();
  resetButton.focus({ preventScroll: true });
});
resetButton.addEventListener("click", reset);
slider.addEventListener("input", () => {
  stage.classList.add("instant");
  setAngle(slider.value * Math.PI / 180);
  draw();
});
slider.addEventListener("change", () => stage.classList.remove("instant"));
phone.addEventListener("change", () => { setLayout(); reset(); });

setLayout();
reset();
