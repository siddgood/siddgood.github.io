// Drawings for the neural network posts. Each function returns an SVG string, so the
// same code draws the first view at build time and redraws it when a reader moves a slider.

export type Fn = 'ReLU' | 'tanh';
type Unit = { w: number; b: number; a: number }; // weight in, bias, weight out
type Net = { fn: Fn; bias: number; units: Unit[] };

const relu4: Unit[] = [
  { w: 1, b: 0, a: 1 },
  { w: -1, b: 0, a: 1 },
  { w: 1, b: -1, a: 2 },
  { w: -1, b: -1, a: 2 },
];

export const nets: Record<string, Net> = {
  'ReLU-1': { fn: 'ReLU', bias: 0, units: relu4.slice(0, 1) },
  'ReLU-2': { fn: 'ReLU', bias: 0, units: relu4.slice(0, 2) },
  'ReLU-4': { fn: 'ReLU', bias: 0, units: relu4 },
  'tanh-1': { fn: 'tanh', bias: 5.45, units: [{ w: 0.5, b: -1, a: 7.15 }] },
  'tanh-2': { fn: 'tanh', bias: 10.9, units: [{ w: 0.5, b: -1, a: 7.15 }, { w: -0.5, b: -1, a: 7.15 }] },
  'tanh-4': {
    fn: 'tanh',
    bias: 6.04,
    units: [
      { w: 1.07, b: -1.27, a: 1.73 },
      { w: -1.07, b: -1.27, a: 1.73 },
      { w: 1.76, b: -3.53, a: 1.55 },
      { w: -1.76, b: -3.53, a: 1.55 },
    ],
  },
  random: {
    fn: 'ReLU',
    bias: 0,
    units: [
      { w: 0.8, b: -0.3, a: 0.5 },
      { w: -0.5, b: 0.4, a: -0.7 },
      { w: 0.3, b: 0.6, a: 0.9 },
      { w: -1.2, b: 0.1, a: 0.2 },
    ],
  },
};

const act = (fn: Fn, z: number) => (fn === 'tanh' ? Math.tanh(z) : Math.max(0, z));
export const output = (net: Net, x: number) =>
  net.units.reduce((sum, u) => sum + u.a * act(net.fn, u.w * x + u.b), net.bias);

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);
export const largestGap = (net: Net) => Math.max(...range(-2, 2, 0.01).map((x) => Math.abs(output(net, x) - x * x)));

const minus = (s: string | number) => String(s).replace('-', '−');
export const num = (v: number, digits: number) => minus((Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v).toFixed(digits));
const signed = (v: number, digits?: number) => {
  const size = Math.abs(v);
  return `${v < 0 ? '−' : '+'} ${digits === undefined ? size : size.toFixed(digits)}`;
};

// ---- small SVG helpers ----
const svg = (w: number, h: number, label: string, body: string) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const label = (x: number, y: number, body: string, cls = '', anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${body}</text>`;
const sub = (letter: string, index: string) => `<tspan class="var">${letter}</tspan><tspan class="sub" dy="4">${index}</tspan>`;
const v = (letter: string) => `<tspan class="var">${letter}</tspan>`;
const xSquared = `${v('x')}²`;

let markers = 0;
const arrows = () => {
  const id = `nn-arrow-${++markers}`;
  return {
    use: `marker-end="url(#${id})"`,
    def: `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="arrow" /></marker></defs>`,
  };
};
const line = (x1: number, y1: number, x2: number, y2: number, extra = '') =>
  `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="edge" ${extra} />`;
/** A line from one circle's edge to another's. */
const link = (x1: number, y1: number, r1: number, x2: number, y2: number, r2: number, extra = '') => {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  return line(x1 + ux * r1, y1 + uy * r1, x2 - ux * (r2 + 2), y2 - uy * (r2 + 2), extra);
};

// ---- still drawings ----
export function mlp() {
  const { use, def } = arrows();
  const r = 21;
  const [inputs, hidden, out] = [[94, 160, 226], [61, 127, 193, 259], 160];
  const [a, b, c, d] = [110, 290, 470, 650];
  const band = (x: number, cls: string) => `<rect x="${x - 42}" y="24" width="84" height="272" rx="8" class="${cls}" />`;
  const node = (x: number, y: number, cls: string, body: string) =>
    `<circle cx="${x}" cy="${y}" r="${r}" class="node ${cls}" />${label(x, y + 5, body)}`;
  const bias = `<tspan class="bias">+ ${v('b')}</tspan>`;
  const names = (x: number, ...lines: string[]) =>
    lines.map((text, i) => label(x, 322 + i * 20, text, i ? 'quiet' : 'strong')).join('');
  return svg(
    760,
    376,
    'A multi-layer perceptron with 3 inputs, two hidden layers of 4 neurons and 1 output',
    def +
      band(a, 'band') + band(b, 'band blue') + band(c, 'band blue') + band(d, 'band') +
      inputs.flatMap((y) => hidden.map((to) => link(a, y, r, b, to, r, use))).join('') +
      hidden.flatMap((y) => hidden.map((to) => link(b, y, r, c, to, r, use))).join('') +
      hidden.map((y) => link(c, y, r, d, out, r, use)).join('') +
      inputs.map((y, i) => node(a, y, '', sub('x', String(i + 1)))).join('') +
      hidden.map((y) => node(b, y, 'blue', bias) + node(c, y, 'blue', bias)).join('') +
      node(d, out, '', v('y')) + label(d, out - 30, bias) +
      names(a, 'Input layer', '3 inputs') +
      names(b, 'Hidden layer 1', '4 neurons', '(3-dimensional)') +
      names(c, 'Hidden layer 2', '4 neurons', '(4-dimensional)') +
      names(d, 'Output layer', '1 neuron'),
  );
}

export function neuron() {
  const { use, def } = arrows();
  const rows: [number, string][] = [[80, '1'], [140, '2'], [240, 'n']];
  const box = (x: number, y: number, w: number, h: number, cls: string) =>
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="6" class="node ${cls}" />`;
  return svg(
    760,
    332,
    'A single neuron: inputs times weights, summed with a bias, then passed through an activation function',
    def +
      '<rect x="150" y="20" width="480" height="264" rx="8" class="band blue" />' +
      rows.map(([y]) => line(91, y, 186, y, use) + link(232, y, 0, 400, 160, 34, use)).join('') +
      line(400, 76, 400, 124, use) + line(434, 160, 510, 160, use) + line(590, 160, 667, 160, use) +
      rows
        .map(
          ([y, i]) =>
            `<circle cx="70" cy="${y}" r="21" class="node" />${label(70, y + 5, sub('x', i))}` +
            box(210, y, 44, 34, 'orange') + label(210, y + 5, sub('w', i), 'weight'),
        )
        .join('') +
      label(70, 196, '⋮', 'quiet') + label(210, 196, '⋮', 'quiet') +
      box(400, 59, 44, 34, 'green') + label(400, 64, v('b'), 'bias') + label(432, 64, 'Bias', 'strong', 'start') +
      '<circle cx="400" cy="160" r="34" class="node blue" />' + label(400, 168, 'Σ', 'big') +
      box(551, 160, 78, 68, 'blue') + label(551, 167, v('σ'), 'big') +
      `<circle cx="690" cy="160" r="21" class="node" />${label(690, 165, v('y'))}` +
      label(70, 312, 'Inputs', 'strong') + label(210, 312, 'Weights', 'strong') + label(400, 312, 'Sum', 'strong') +
      label(551, 312, 'Activation function', 'strong') + label(690, 312, 'Output', 'strong'),
  );
}

// ---- graphs ----
type Frame = { X: (x: number) => number; Y: (y: number) => number };
const graphWidth = 560;
const curve = ({ X, Y }: Frame, f: (x: number) => number, from: number, to: number, cls: string, top = Infinity) =>
  `<path class="${cls}" d="${range(from, to, 0.02)
    .map((x) => [x, f(x)])
    .filter(([, y]) => y <= top)
    .map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`)
    .join('')}" />`;
const axes = ({ X, Y }: Frame, xs: number[], ys: number[], bottom: number) =>
  ys
    .map(
      (y) =>
        `<line x1="${X(xs[0])}" x2="${X(xs.at(-1)!)}" y1="${Y(y)}" y2="${Y(y)}" class="${y === 0 ? 'axis' : 'grid'}" />` +
        label(X(xs[0]) - 10, Y(y) + 4, minus(y), 'quiet', 'end'),
    )
    .join('') + xs.map((x) => label(X(x), bottom, minus(x), 'quiet')).join('');

export function activation(fn: Fn) {
  const tanh = fn === 'tanh';
  const f: Frame = { X: (x) => 296 + x * 60, Y: (y) => (tanh ? 122 - y * 84 : 206 - y * 42) };
  const dot = (x: number) => `<circle cx="${f.X(x)}" cy="${f.Y(act(fn, x))}" r="5.5" class="dot" />`;
  return svg(
    graphWidth,
    256,
    tanh
      ? 'tanh is an S-shaped curve that stays between -1 and 1'
      : 'ReLU is flat at 0 for negative inputs and a straight line for positive inputs',
    axes(f, [-4, -2, 0, 2, 4], tanh ? [-1, 0, 1] : [0, 2, 4], 244) +
      `<line x1="${f.X(0)}" x2="${f.X(0)}" y1="26" y2="218" class="axis" />` +
      label(f.X(4) + 16, 244, v('z'), 'quiet') +
      curve(f, (x) => act(fn, x), -4, 4, 'line') +
      dot(2) +
      (tanh
        ? label(f.X(2) + 8, f.Y(1) + 34, 'tanh(2) ≈ 0.96', 'strong', 'start')
        : dot(-2) + label(f.X(-2), f.Y(0) - 16, 'ReLU(−2) = 0', 'strong') + label(f.X(2) + 12, f.Y(2) + 18, 'ReLU(2) = 2', 'strong', 'start')),
  );
}

export function oneNeuron(fn: Fn, w: number, b: number) {
  const f: Frame = { X: (x) => 290 + x * 80, Y: (y) => 250 - y * 45 };
  return svg(
    graphWidth,
    346,
    'The output of a single neuron as its weight and bias change, next to x squared',
    label(50, 24, `${v('y')} = ${fn}(<tspan class="weight">${num(w, 1)}</tspan>${v('x')} <tspan class="bias">${signed(b, 1)}</tspan>)`, 'strong title', 'start') +
      axes(f, [-3, -2, -1, 0, 1, 2, 3], [-1, 0, 1, 2, 3, 4], 336) +
      curve(f, (x) => x * x, -3, 3, 'target', 4.5) +
      label(f.X(2.13) + 8, f.Y(4.2), `${v('y')} = ${xSquared}`, 'quiet', 'start') +
      curve(f, (x) => act(fn, w * x + b), -3, 3, 'line', 4.5),
  );
}

export function network(net: Net, x: number) {
  const n = net.units.length;
  const mid = 34 + 22 + ((Math.max(n, 2) - 1) * 62) / 2;
  const y = (i: number) => mid + (i - (n - 1) / 2) * 62;
  const height = Math.max(mid + ((n - 1) * 62) / 2 + 44, mid + 88);
  return svg(
    760,
    height,
    `The network with input ${num(x, 1)} and output ${num(output(net, x), 2)}`,
    label(90, 18, 'Input', 'quiet') + label(335, 18, 'Hidden layer', 'quiet') + label(660, 18, 'Output', 'quiet') +
      net.units.map((_, i) => line(122, mid, 220, y(i)) + line(450, y(i), 624, mid)).join('') +
      `<circle cx="90" cy="${mid}" r="32" class="node" />${label(90, mid + 5, num(x, 1), 'strong')}` +
      net.units
        .map((u, i) => {
          const h = act(net.fn, u.w * x + u.b);
          const size = Math.abs(h);
          return (
            `<rect x="220" y="${y(i) - 22}" width="230" height="44" rx="6" class="node ${size > 0.001 ? 'blue' : ''}" />` +
            `<rect x="220" y="${y(i) - 22}" width="230" height="44" rx="6" class="heat" style="opacity: ${Math.min(0.3, size * 0.22).toFixed(3)}" />` +
            label(234, y(i) + 5, `${net.fn}(<tspan class="weight">${minus(u.w)}</tspan>${v('x')} <tspan class="bias">${signed(u.b)}</tspan>)`, '', 'start') +
            label(436, y(i) + 5, num(h, 2), 'strong', 'end') +
            label(462, i < n / 2 ? y(i) - 10 : y(i) + 22, `× ${minus(u.a)}`, 'weight', 'start')
          );
        })
        .join('') +
      `<circle cx="660" cy="${mid}" r="36" class="node blue" />${label(660, mid + 5, num(output(net, x), 2), 'strong')}` +
      label(660, mid + 58, `+ ${net.bias}`, 'bias') + label(660, mid + 78, `${xSquared} = ${(x * x).toFixed(2)}`, 'quiet'),
  );
}

export function networkGraph(net: Net, x: number, low = -2, high = 6) {
  const unit = 224 / (high - low);
  const f: Frame = { X: (v) => 290 + v * 120, Y: (v) => 20 + (high - v) * unit };
  const step = high - low > 6 ? 2 : 1;
  return svg(
    graphWidth,
    276,
    'The output of the network compared to x squared between -2 and 2',
    axes(f, [-2, -1, 0, 1, 2], range(low, high, step), 270) +
      curve(f, (v) => v * v, -2, 2, 'target') +
      curve(f, (v) => output(net, v), -2, 2, 'line') +
      `<circle cx="${f.X(x)}" cy="${f.Y(output(net, x))}" r="5.5" class="dot" />`,
  );
}
