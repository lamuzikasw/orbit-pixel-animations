const { cos, sin, abs, round } = Math;
export const fleet = [
  {
    paint: 0xff5940,
    jet: 0x50caff,
    rate: 1.24,
    turn: 9,
    ports: [-2, 2],
    stern: -12,
  },
  {
    paint: 0x26c4d2,
    jet: 0xffac43,
    rate: 1,
    turn: 6,
    ports: [-4, 4],
    stern: -13,
  },
  {
    paint: 0xffad33,
    jet: 0xff723a,
    rate: 0.76,
    turn: 3.6,
    ports: [-5, 0, 4],
    stern: -15,
  },
  {
    paint: 0xb293fa,
    jet: 0x53ffed,
    rate: 0.92,
    turn: 5,
    ports: [-7, 7],
    stern: -12,
  },
  {
    paint: 0x58ff99,
    jet: 0xa574ff,
    rate: 1.12,
    turn: 7.6,
    ports: [0],
    stern: -12,
  },
];
export const fighter = [
  "....aa......................",
  "....oaa.....................",
  ".....oaaw...................",
  "......oawwgg................",
  "..gggggowwwwwwgg............",
  ".bgggggoowwwwwwwgg..........",
  "bbddddggoowwwwwwwwwww.......",
  ".bggggggggoowwwddcccbwg.....",
  "...dgggggggoowggddbbdwwwgg..",
  ".bgggggggggoooggggggggggggww",
  "bbddddgggaaaaoooooogggggggg.",
  ".bgggggaaaaaaagggggggggddd..",
  "..ggggaaoooodddddddddd......",
  "....aaaooogg................",
  "...aaooodd..................",
  "..aoodd.....................",
  ".odd........................",
];
const hulls = [
  fighter,
  [
    ".......aa.................",
    ".......gaa................",
    ".....gggwaa...............",
    "..bbddddggwwg.............",
    ".bgggggaaaaawwgg..........",
    "......dddggaaawwgg........",
    "....ggggwwwwwwwwwwwgg.....",
    "...bgdddaaaaaaggddccbwgg..",
    "...bddddaaaaaaggdccbbdwwg.",
    "....dggggggggggdddddddggg.",
    ".bbgggdgdgaaaaagggaaaggd..",
    "bbddddgwwgaaaawwwwggdd....",
    ".bbggggaaawwwggggdd.......",
    ".....gaawwggd.............",
    "....gaawgd................",
    "...gawgd..................",
    "...gg.....................",
  ],
  [
    "..ggggggggggggggggggggg.........",
    ".bgddddddddddddddddddddg........",
    ".bggawwggawwggawwggawwggg.......",
    "..dgaaaogaaaogaaaogaaaoggwwgg...",
    "...doooogoooogoooogoooodggggwg..",
    ".bbgggggggggggggggggggggaaaawwg.",
    "bbddddddddddddddddddddddgdcbbbdg",
    ".bgwwwwwwwwwwwwwwwwwwwwwgdccbbdg",
    "..ddddddddddddddddddddddgddddddg",
    ".bggawwggawwggawwggawwgggaaaaagg",
    "bbdgaaaogaaaogaaaogaaaoggwwwwgg.",
    ".bdgoooogoooogoooogoooodgggggd..",
    "..dgggggggggggggggggggggddd.....",
    "...ddddddddddddddddddddd........",
  ],
  [
    "......wwwwwwg...............",
    "..bbgggaaaaawwwgg...........",
    ".bbddddooooooggwwgg.........",
    "..bgggggggggggddddd.........",
    "......ddggd.................",
    ".......dggd...ggwwwwgg......",
    ".....ggggggggwwwaaaaawwgg...",
    "....gggawwaggggaaaddccbbwg..",
    "...gggaabbbaagggaadccbbbawg.",
    "...dgoobccboooggoadbbbbboggg",
    "....dgoabbboogggooddddddogd.",
    ".....dgggggggooooggggggdd...",
    ".......dggd...dddddddd......",
    "......ggwwg.................",
    "..bgggwwwwwwwwwwggg.........",
    ".bbddddaaaaaaggwwgg.........",
    "..bbgggoooooogggdd..........",
    "......ddddddd...............",
  ],
  [
    "..........aaag.............",
    ".........aag...............",
    ".......aog.....gg..........",
    ".....aogg...gggggggg.......",
    "....aogg..gggooaaaoggg.....",
    "...aogg.gggooabcccbaogg....",
    "..aogg.ggggoabccwwcbaogg...",
    ".aoggdggogooabccwccbaoggg..",
    "baogggoooogoabccccbbaogggga",
    ".aoggdggogoooaabbbbaoggg...",
    "..aogg.ggggoooaaaaooggg....",
    "...aogg..ggggoooooggg......",
    "....aogg....ggggggg........",
    ".....aogg..................",
    ".......aog.................",
    ".........aagg..............",
    "..........aaaa.............",
  ],
];
const palette = [
  [0xffc56a, 0xe4583f, 0x97a4c5, 0x393459, 0xfff7e3, 0x48b4f1, 0xb9ffff],
  [0x44e5df, 0x157c98, 0x91aece, 0x27264b, 0xfffcec, 0x298cec, 0xcaffff],
  [0xffc34b, 0xc96031, 0xb19ca5, 0x352438, 0xfff2bf, 0x367cca, 0x98fafe],
  [0xcdb2ff, 0x8454c3, 0x8491c0, 0x282044, 0xf6f7fa, 0x38a9bf, 0xacfff2],
  [0x69ffa9, 0x218980, 0x9861c8, 0x251845, 0xffffff, 0x29b099, 0xc6ffcc],
];
const sprites = hulls.map((rows, id) =>
  rows.map((row) =>
    Array.from(row, (k) => palette[id]["aogdwbc".indexOf(k)] || 0),
  ),
);
// Inverse sampling keeps the original one-pixel details instead of stamping
// overlapping squares. Rotate continuously through vertical flight, including during rolls.
export function renderer(dot, blend) {
  return function render(id, x, y, angle, roll, scale, rim = 0) {
    const grid = sprites[id],
      cx = id === 0 ? 13 : Math.floor(grid[0].length / 2),
      cy = Math.floor(grid.length / 2);
    const cs = cos(angle),
      sn = sin(angle);
    const c = cos(roll),
      height = (0.38 + 0.62 * abs(c)) * (c < 0 ? -1 : 1);
    const size = scale * (id === 0 ? 1.23 : 1.16);
    const bound = Math.ceil(20 * size);
    x = round(x);
    y = round(y);
    for (let j = -bound; j <= bound; j++)
      for (let i = -bound; i <= bound; i++) {
        const a = round((i * cs + j * sn) / size) + cx;
        const b = round((j * cs - i * sn) / (size * height)) + cy;
        const col = grid[b]?.[a];
        if (col) {
          // Light the raised centre of the hull and the wing facing the key light.
          const side = Math.sign(b - cy) * cs * height;
          const light = side < -0.23 ? 0.18 : 0;
          const shade = (c < 0 ? 0.29 : 0) + (side > 0.23 ? 0.22 : 0);
          const surface = blend(blend(col, 0x211735, shade), 0xffedc4, light);
          dot(x + i, y + j, surface);
        } else if (
          size > 0.86 &&
          (grid[b]?.[a + 1] ||
            grid[b]?.[a - 1] ||
            grid[b + 1]?.[a] ||
            grid[b - 1]?.[a])
        )
          dot(
            x + i,
            y + j,
            blend(0x100d2b, 0xffe6a3, rim * (i < 0 ? 1 : 0.52)),
            0.92 + 0.08 * rim,
          );
      }
  };
}
