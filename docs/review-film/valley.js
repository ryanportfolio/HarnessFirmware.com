export function valley(ctx, width, height) {
  if (width <= 0 || height <= 0) return;

  const W = 1750;
  const H = 1000;
  ctx.save();
  ctx.scale(width / W, height / H);
  const stage = new Path2D();
  stage.rect(0, 0, W, H);
  ctx.clip(stage);

  function cut(fill, ...points) {
    const shape = new Path2D();
    shape.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) shape.lineTo(points[i], points[i + 1]);
    shape.closePath();
    ctx.fillStyle = fill;
    ctx.fill(shape);
  }

  function wash(y0, y1, top, bottom) {
    const ink = ctx.createLinearGradient(0, y0, 0, y1);
    ink.addColorStop(0, top);
    ink.addColorStop(1, bottom);
    return ink;
  }

  function disk(x, y, rx, ry, fill) {
    const shape = new Path2D();
    shape.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill(shape);
  }

  ctx.fillStyle = wash(0, 765, '#102520', '#304c41');
  ctx.fillRect(0, 0, W, H);
  const dusk = ctx.createRadialGradient(1470, 255, 0, 1470, 255, 895);
  dusk.addColorStop(0, 'rgba(98, 153, 128, .29)');
  dusk.addColorStop(.52, 'rgba(75, 129, 110, .11)');
  dusk.addColorStop(1, 'rgba(75, 129, 110, 0)');
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, W, H);

  // Two quiet scraps of cloud, kept away from the visual center.
  cut('rgba(126, 166, 144, .07)', 0, 209, 131, 193, 207, 196, 268, 187,
    406, 184, 313, 200, 219, 204, 157, 216, 0, 219);
  cut('rgba(134, 174, 153, .07)', 1191, 272, 1287, 255, 1433, 250, 1380, 263, 1281, 268);

  const mx = .90 * W;
  const my = .15 * H;
  const rx = .06 * height * W / width;
  const ry = .06 * H;
  const halo = ctx.createRadialGradient(mx, my, ry * .8, mx, my, ry * 2.4);
  halo.addColorStop(0, 'rgba(164, 203, 163, .13)');
  halo.addColorStop(1, 'rgba(164, 203, 163, 0)');
  disk(mx, my, ry * 2.4, ry * 2.4, halo);
  disk(mx, my, rx, ry, wash(my - ry, my + ry, '#a8c6a6', '#799f87'));

  // Long cuts hold the silhouettes; the facets pick up light from the right.
  cut(wash(328, 760, '#34554c', '#233e36'), 0, 501, 145, 421, 214, 427, 389, 325,
    492, 382, 544, 398, 591, 432, 681, 415, 808, 484, 910, 551, 1028, 499,
    1139, 427, 1206, 442, 1372, 360, 1490, 429, 1579, 418, 1750, 496, 1750, H, 0, H);
  cut('rgba(136, 174, 155, .13)', 389, 325, 492, 382, 544, 398, 591, 432,
    501, 418, 452, 453, 431, 411);
  cut('rgba(10, 29, 26, .22)', 389, 325, 431, 411, 452, 453, 432, 540, 247, 539);
  cut('rgba(117, 163, 145, .10)', 681, 415, 808, 484, 910, 551, 758, 515, 728, 475);
  cut('rgba(162, 191, 162, .14)', 1372, 360, 1490, 429, 1579, 418, 1621, 438,
    1520, 446, 1461, 482, 1418, 433);
  cut('rgba(10, 31, 26, .19)', 1372, 360, 1418, 433, 1461, 482, 1390, 549, 1186, 545);

  cut(wash(460, 862, '#28483e', '#19372f'), 0, 516, 85, 505, 137, 516, 231, 478,
    361, 539, 464, 559, 583, 621, 744, 604, 949, 664, 1046, 623, 1176, 602,
    1258, 549, 1317, 555, 1441, 506, 1559, 538, 1632, 525, 1750, 548, 1750, H, 0, H);
  cut('rgba(132, 174, 144, .11)', 231, 478, 361, 539, 464, 559, 405, 570, 356, 555, 309, 577);
  cut('rgba(7, 24, 20, .19)', 231, 478, 309, 577, 282, 656, 71, 649);
  cut('rgba(132, 174, 144, .11)', 1441, 506, 1559, 538, 1632, 525, 1591, 553,
    1509, 589, 1497, 551);
  cut('rgba(7, 24, 20, .17)', 1441, 506, 1497, 551, 1509, 589, 1434, 668, 1278, 655);

  cut(wash(608, 913, '#203d33', '#132c25'), 0, 631, 107, 610, 211, 648, 288, 648,
    402, 704, 511, 726, 654, 784, 828, 810, 1020, 858, 1302, 905, 1750, 935, 1750, H, 0, H);
  cut('rgba(103, 158, 130, .09)', 107, 610, 211, 648, 288, 648, 402, 704, 255, 690, 181, 674);
  cut(wash(643, 949, '#1c3a31', '#112922'), 0, 928, 252, 906, 490, 870, 693, 860,
    883, 814, 1039, 793, 1178, 744, 1250, 747, 1356, 692, 1457, 682, 1551, 632,
    1657, 659, 1750, 639, 1750, H, 0, H);
  cut('rgba(103, 158, 130, .09)', 1551, 632, 1657, 659, 1750, 639, 1671, 676, 1608, 686);

  // Two irregular runs of cut pines, stitched together by each ground edge.
  let seed = 409731;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function timber(ink, ground, spacing, tallest) {
    cut(ink, ...ground.flat(), W, H, 0, H);
    let slope = 0;
    for (let x = 0; x <= W; x += spacing * (.50 + random())) {
      while (x > ground[slope + 1][0]) slope++;
      const [x0, y0] = ground[slope];
      const [x1, y1] = ground[slope + 1];
      const y = y0 + (y1 - y0) * (x - x0) / (x1 - x0) + 3;
      const h = 14 + tallest * (.34 + .66 * random()) + 6 * Math.cos(x / 66);
      const w = h * (.14 + .10 * random());
      const lean = (random() - .5) * w;
      cut(ink, x + lean, y - h, x + w * .49, y - h * .65, x + w * .20, y - h * .67,
        x + w * .79, y - h * .39, x + w * .42, y - h * .43, x + w, y - h * .12,
        x + w * .30, y, x - w * .27, y, x - w * .95, y - h * .15,
        x - w * .40, y - h * .43, x - w * .76, y - h * .37, x - w * .24, y - h * .68,
        x - w * .49, y - h * .64);
    }
  }
  timber('#10251e', [[0, 956], [189, 953], [389, 964], [646, 963], [884, 970],
    [1074, 970], [1289, 956], [1503, 949], [1750, 953]], 12, 32);
  timber('#091813', [[0, 973], [149, 963], [300, 972], [507, 980], [769, 975],
    [1027, 983], [1244, 975], [1496, 979], [1634, 968], [1750, 971]], 16, 42);

  // Fine ink and paper flecks, batched into two deterministic masks.
  for (const ink of ['rgba(198, 216, 183, .065)', 'rgba(4, 15, 12, .14)']) {
    const grain = new Path2D();
    for (let i = 0; i < 20000; i++) {
      grain.rect(random() * W, random() * H, .45 + random() * 2, .45 + random() * 1.3);
    }
    ctx.fillStyle = ink;
    ctx.fill(grain);
  }
  ctx.restore();
}
