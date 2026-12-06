/**
 * Mandate: the Stipend mark built as an object. A square tray with a raised
 * rim (the mandate), a pad set into its floor, and a puck (the agent) resting
 * on the pad. The pointer is where the agent wants to go: the puck follows it
 * on a spring, anywhere inside the tray, and stops at the rim. The wall it is
 * held by takes the bright edge. The slider is the rim's width: a wider rim
 * leaves the agent less room.
 *
 * The pattern: a continuous position, clamped. Two springs, a hit test on the
 * ground plane (which never moves), and a rest pose that is the mark itself.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, proj, ringAt, rrect, run,
  spring, stepS, unproj, mk, pointer, put, reflect, register, disposer, solid,
} = HL;

const E = 120, MID = E / 2, R0 = 34, WH = 11, PR = 19, PH = 7, PAD = 31;

/** A run of screen points ordered left to right. */
const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/** The tray for a rim of width rw: `far` goes under the puck, `near` over it. Each entry is [d, class]. */
function tray(P, front, rw) {
  const outer = rrect(0, 0, E, E, R0, 10);
  const ir = Math.max(3, R0 - rw);
  const inner = rrect(rw, rw, E - rw, E - rw, ir, 10);
  const far = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), "sil"],
    [poly(ringAt(P, inner, WH)), "nf"],
    [open(ringAt(P, run(inner, (q) => !front(q)), 0)), "nf lo"],
  ];
  // the near rim, one opaque piece from its inner top edge down to the floor line
  const iF = LR(ringAt(P, run(inner, front), WH)), oT = LR(ringAt(P, run(outer, front), WH)), oB = LR(ringAt(P, run(outer, front), 0));
  const near = [
    [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
    [open(oT), "nf lo"],
    [open(iF), "nf"],
    [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
  ];
  return { outer, inner, ir, far, near };
}

/** Where the puck's centre may go inside a rim of width rw: a square with rounded corners. */
function limit(rw, ir) {
  const L = MID - rw - PR - 1, cr = Math.max(0, ir - PR - 1), c0 = L - cr;
  return (x, y) => {
    let dx = clamp(x - MID, -L, L), dy = clamp(y - MID, -L, L);
    if (Math.abs(dx) > c0 && Math.abs(dy) > c0) {
      const ex = dx - Math.sign(dx) * c0, ey = dy - Math.sign(dy) * c0, d = Math.hypot(ex, ey);
      if (d > cr) { dx = Math.sign(dx) * c0 + (ex / d) * cr; dy = Math.sign(dy) * c0 + (ey / d) * cr; }
    }
    return [MID + dx, MID + dy];
  };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let rw = value;

  // Fitted to the tray with its reflection room, so no pose leaves the frame.
  const C = Cam(45, 0.5, 1.78);
  fit(C, [[0, 0, WH], [E, E, -10], [E, 0, 0], [0, E, 0]], 200, 160);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const shadowG = mk("g", {}, g), farG = mk("g", {}, g);
  const pad = mk("path", { class: "nf lo" }, g);
  const puck = solid(g);
  const nearG = mk("g", {}, g);
  const wall = mk("path", { class: "nf hi" }, g);

  let T, fence;
  function build() {
    T = tray(P, front, rw);
    fence = limit(rw, T.ir);
    shadowG.replaceChildren();
    reflect(svg, shadowG, P, front, T.outer, 0, 14);
    farG.replaceChildren();
    nearG.replaceChildren();
    for (const [d, cls] of T.far) mk("path", { d, class: cls }, farG);
    for (const [d, cls] of T.near) mk("path", { d, class: cls }, nearG);
    pad.setAttribute("d", poly(ringAt(P, rrect(PAD - 2, PAD - 2, E - PAD + 2, E - PAD + 2, 16, 8), 0)));
  }
  build();

  const sx = spring(MID), sy = spring(MID);
  let push = null, drawn = "";

  function drawPuck() {
    const x = sx.x, y = sy.x, key = x.toFixed(2) + "," + y.toFixed(2);
    if (key === drawn) return;
    drawn = key;
    const ring = rrect(x - PR, y - PR, x + PR, y + PR, PR, 12);
    const inner = rrect(x - PR + 1.6, y - PR + 1.6, x + PR - 1.6, y + PR - 1.6, PR - 1.6, 12);
    put(puck, { sil: poly(hull(ringAt(P, ring, PH).concat(ringAt(P, ring, 0)))), crease: open(ringAt(P, run(inner, front), PH)) });
  }

  function drawWall() {
    // one highlight: the puck when it is free, the wall that holds it when it is not
    puck.sil.classList.toggle("hi", !push);
    puck.sil.classList.toggle("sil", !!push);
    if (!push) { wall.setAttribute("d", ""); return; }
    const [dx, dy] = push, n = Math.hypot(dx, dy) || 1;
    const seg = run(T.inner, (q) => (q.nu * dx + q.nv * dy) / n > 0.72);
    wall.setAttribute("d", seg.length > 1 ? open(ringAt(P, seg, WH)) : "");
  }

  const B = register(stage, (dt) => {
    const a = stepS(sx, dt), b = stepS(sy, dt);
    drawPuck();
    return a || b;
  });
  bag.add(B.unregister);

  let over = null;
  function retarget() {
    if (!over) {
      sx.t = MID; sy.t = MID; push = null;
      read.textContent = "rest";
    } else {
      const [cx, cy] = fence(over[0], over[1]);
      sx.t = cx; sy.t = cy;
      const dx = over[0] - cx, dy = over[1] - cy;
      push = Math.hypot(dx, dy) > 0.5 ? [dx, dy] : null;
      read.textContent = push ? "held" : "within";
    }
    drawWall();
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  drawPuck();
  drawWall();

  return {
    set: (v) => { rw = v; build(); drawn = ""; retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "mandate",
  means: "An agent moves freely inside its mandate and is held at the edge.",
  rules: [1, 3, 4, 5, 6],
  range: [8, 12, 18],
  tour: [[192, 127], [345, 233], [196, 196], null],
  mount,
});
