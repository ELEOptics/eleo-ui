// Plan #512 (agent_docs/plans/512-plot-scale.md), outcome O3 (issue #529, Files from CR #592; #530 writes the wrappers and unskips, CR #593).
// oracle: reference the renderers (a width the caller gives reaches the renderer; none given reaches it as undefined, so it draws its default).
// The six framed wrappers are compiled for the server against a stub `@eleoptics/plots` whose renderers print the width they got, in a temp
// dir as map2d-svelte.test.js does. The server has no layout, so `bind:contentRect` measures nothing there: the wrapper must pass the
// caller's width, or none, never 0 or NaN. Map2D's typed SVG is drawn in an effect, which does not run in SSR, so it is checked for its frame only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

test('wrappers pass width through on the server', async () => {
  const { compile } = await import('svelte/compiler');
  const { render } = await import('svelte/server');
  const dir = mkdtempSync(join(tmpdir(), 'plots-svelte-'));
  try {
    const stub = (name) => `export const ${name} = (p) => '<svg data-width="' + p.width + '"></svg>';`;
    writeFileSync(join(dir, 'plots.js'), ['curve', 'bars', 'spot', 'layout2D'].map(stub).join('\n') + '\nexport const map2D = () => ({ lo: 0, hi: 1 });\nexport const interact = () => () => {};\nexport const readout = () => \'\';');
    writeFileSync(join(dir, 'theme.js'), 'export const themeTick = () => 0;');
    writeFileSync(join(dir, 'interact.js'), readFileSync(new URL('../../packages/plots-svelte/src/lib/interact.svelte.js', import.meta.url), 'utf8').replaceAll("'@eleoptics/plots'", '"./plots.js"'));
    const load = async (name) => {
      const src = readFileSync(new URL(`../../packages/plots-svelte/src/lib/${name}.svelte`, import.meta.url), 'utf8');
      const js = compile(src, { generate: 'server', filename: `${name}.svelte` }).js.code
        .replaceAll("'svelte/internal/server'", JSON.stringify(import.meta.resolve('svelte/internal/server')))
        .replaceAll("'@eleoptics/plots'", '"./plots.js"').replaceAll("'./theme.svelte.js'", '"./theme.js"').replaceAll("'./interact.svelte.js'", '"./interact.js"');
      writeFileSync(join(dir, `${name}.js`), js);
      return (await import(pathToFileURL(join(dir, `${name}.js`)).href)).default;
    };
    const props = {
      CurvePlot: { series: [{ points: [[0, 1], [1, 0]], index: 0 }] },
      BarPlot: { categories: ['1'], series: [{ values: [1], index: 0 }] },
      SpotDiagram: {},
      Layout2D: {},
    };
    for (const [name, p] of Object.entries(props)) {
      const Wrapper = await load(name);
      assert.match(render(Wrapper, { props: { ...p, width: 300 } }).body, /data-width="300"/, `${name} drops the width it is given`);
      assert.match(render(Wrapper, { props: p }).body, /data-width="undefined"/, `${name} passes a width on the server when none is given`);
    }
    const Map2D = await load('Map2D');
    assert.match(render(Map2D, { props: { values: [[0, 1], [1, 0]], extent: [-1, 1, -1, 1], width: 300 } }).body, /<div class="eleo-svg"/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Plan #804, outcome O4 (issue #843). oracle: closed-form (binds minus stops is the number of live listeners: one while marks, tooltip or a callback is on, none when marks and tooltip are off and no callback is given; CR #857).
// The hover action is imported against a stub `interact` that counts binds and stops.
test('hover binds unless marks and tooltip are off', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'plots-svelte-hover-'));
  try {
    const count = { binds: 0, stops: 0 };
    globalThis.__hoverCount = count;
    writeFileSync(join(dir, 'plots.js'), 'export const interact = () => { globalThis.__hoverCount.binds++; return () => { globalThis.__hoverCount.stops++; }; };');
    writeFileSync(join(dir, 'interact.js'), readFileSync(new URL('../../packages/plots-svelte/src/lib/interact.svelte.js', import.meta.url), 'utf8').replaceAll("'@eleoptics/plots'", '"./plots.js"'));
    const { hover } = await import(pathToFileURL(join(dir, 'interact.js')).href);
    const live = () => count.binds - count.stops;
    const el = {};

    const off = { marks: false, tooltip: false };
    const none = hover(el, off);
    assert.equal(live(), 0, 'marks and tooltip off with no callback still binds');
    none.update({ ...off, onhover() {} });
    assert.equal(live(), 1, 'a callback added later does not bind');
    none.update(off);
    assert.equal(live(), 0, 'a callback removed later does not stop');
    none.update({ ...off, onselect() {} });
    assert.equal(live(), 1, 'onselect added later does not bind');
    none.update({ ...off, onselect() {}, onhover() {} });
    assert.equal(live(), 1, 'a changed callback leaks or drops the listener');
    none.update({ tooltip: false });
    assert.equal(live(), 1, 'marks on by default does not bind');
    none.update({ marks: false });
    assert.equal(live(), 1, 'tooltip on by default does not bind');
    none.destroy();
    assert.equal(live(), 0, 'destroy leaves a listener');

    const bare = hover(el, {});
    assert.equal(live(), 1, 'the default marks and tooltip do not bind without a callback');
    bare.destroy();
    assert.equal(live(), 0);

    const undef = hover(el, undefined);
    assert.equal(live(), 1, 'undefined options do not bind the defaults');
    undef.destroy();
    assert.equal(live(), 0);
  } finally {
    delete globalThis.__hoverCount;
    rmSync(dir, { recursive: true, force: true });
  }
});

// Plan #804, outcome O5 (issue #948). oracle: closed-form (a data change keeps the one binding: binds stay 1 across updates with new axes, values and callbacks, and the bound options read the latest; interact copies its options at bind time, so the action hands it stable ones).
test('a data change keeps one interact binding', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'plots-svelte-hover-'));
  try {
    const count = { binds: 0, stops: 0, opts: null };
    globalThis.__hoverCount = count;
    writeFileSync(join(dir, 'plots.js'), 'export const interact = (el, o) => { globalThis.__hoverCount.binds++; globalThis.__hoverCount.opts = o; return () => { globalThis.__hoverCount.stops++; }; };');
    writeFileSync(join(dir, 'interact.js'), readFileSync(new URL('../../packages/plots-svelte/src/lib/interact.svelte.js', import.meta.url), 'utf8').replaceAll("'@eleoptics/plots'", '"./plots.js"'));
    const { hover } = await import(pathToFileURL(join(dir, 'interact.js')).href);
    const live = () => count.binds - count.stops;
    const seen = [];
    const a = hover({}, { onhover: (e) => seen.push(['a', e]), onview() {}, values: [[1]], axes: { x: { unit: 'mm' }, y: { unit: 'um' } } });
    assert.equal(count.binds, 1);
    const bound = count.opts;
    a.update({ onhover: (e) => seen.push(['b', e]), onview() {}, values: [[2]], axes: { x: { unit: 'cm' }, y: { unit: 'nm' }, value: { unit: 'V' } } });
    assert.equal(count.binds, 1, 'a data change rebinds interact');
    assert.equal(count.stops, 0, 'a data change stops interact');
    assert.equal(bound.values[0][0], 2, 'the bound options read stale values');
    assert.equal(bound.axes.x.unit, 'cm', 'the bound options read stale axes');
    assert.equal(bound.axes.value.unit, 'V');
    bound.onhover(7);
    assert.deepEqual(seen, [['b', 7]], 'the bound options call a stale callback');
    a.update({ onhover: () => {}, onview() {}, values: [[3]] });
    assert.equal(bound.axes.x, undefined);
    assert.equal(count.binds, 1);
    a.update({ onhover: () => {}, onview() {}, values: undefined });
    assert.equal(count.binds, 2, 'values removed keeps a binding that reads them');
    assert.equal(live(), 1);
    a.update({ onhover: () => {}, values: undefined });
    assert.equal(count.binds, 3, 'onview removed keeps its listeners');
    assert.equal(live(), 1);
    a.update({ marks: false, tooltip: false });
    assert.equal(live(), 0, 'all callbacks and marks off do not stop');
    a.destroy();
    assert.equal(live(), 0);
  } finally {
    delete globalThis.__hoverCount;
    rmSync(dir, { recursive: true, force: true });
  }
});

// Plan #804 M2 (issue #820). oracle: closed-form (a callback goes to the hover action, never to the renderer: the renderer's props hold no onhover or onselect;
// the action itself runs in the browser, tests/svelte.spec.js). SpotDiagram's axes are its unit on both x and y.
test('spot and fan callbacks', async () => {
  const { compile } = await import('svelte/compiler');
  const { render } = await import('svelte/server');
  const dir = mkdtempSync(join(tmpdir(), 'plots-svelte-cb-'));
  try {
    const stub = (name) => `export const ${name} = (p) => '<svg data-keys="' + Object.keys(p).join(',') + '"></svg>';`;
    writeFileSync(join(dir, 'plots.js'), ['spot'].map(stub).join('\n') + '\nexport const interact = () => () => {};');
    writeFileSync(join(dir, 'interact.js'), 'export const hover = () => ({});');
    for (const name of ['SpotDiagram']) {
      const src = readFileSync(new URL(`../../packages/plots-svelte/src/lib/${name}.svelte`, import.meta.url), 'utf8');
      assert.match(src, /use:hover=\{\{[^}]*onhover,\s*onselect/, `${name} does not pass its callbacks to the hover action`);
      const js = compile(src, { generate: 'server', filename: `${name}.svelte` }).js.code
        .replaceAll("'svelte/internal/server'", JSON.stringify(import.meta.resolve('svelte/internal/server')))
        .replaceAll("'@eleoptics/plots'", '"./plots.js"').replaceAll("'./interact.svelte.js'", '"./interact.js"');
      writeFileSync(join(dir, `${name}.js`), js);
      const Wrapper = (await import(pathToFileURL(join(dir, `${name}.js`)).href)).default;
      const body = render(Wrapper, { props: { onhover() {}, onselect() {} } }).body;
      assert.doesNotMatch(body, /onhover|onselect/, `${name} hands a callback to the renderer`);
    }
    assert.match(readFileSync(new URL('../../packages/plots-svelte/src/lib/SpotDiagram.svelte', import.meta.url), 'utf8'), /axes: \{ x: \{ unit \}, y: \{ unit \} \}/, 'SpotDiagram axes are not its unit');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Plan #804 M2 (issue #821). oracle: closed-form (as 'spot and fan callbacks': a callback goes to the hover action, never to the renderer; the action runs in the browser, tests/svelte.spec.js).
// BarPlot's axes are its y spec; Map2D's typed div gets the hover action with its `values` and x/y specs, and no canvas (the sample canvas is gone); Layout2D's are mm on both axes.
test('bar, map and layout callbacks', async () => {
  const { compile } = await import('svelte/compiler');
  const { render } = await import('svelte/server');
  const dir = mkdtempSync(join(tmpdir(), 'plots-svelte-cb2-'));
  try {
    const stub = (name) => `export const ${name} = (p) => '<svg data-keys="' + Object.keys(p).join(',') + '"></svg>';`;
    writeFileSync(join(dir, 'plots.js'), ['bars', 'layout2D', 'map2D'].map(stub).join('\n') + '\nexport const interact = () => () => {};');
    writeFileSync(join(dir, 'interact.js'), 'export const hover = () => ({});');
    writeFileSync(join(dir, 'theme.js'), 'export const themeTick = () => 0;');
    const read = (name) => readFileSync(new URL(`../../packages/plots-svelte/src/lib/${name}.svelte`, import.meta.url), 'utf8');
    for (const name of ['BarPlot', 'Map2D', 'Layout2D']) {
      const src = read(name);
      assert.match(src, /use:hover=\{\{[^}]*onhover,\s*onselect/, `${name} does not pass its callbacks to the hover action`);
      const js = compile(src, { generate: 'server', filename: `${name}.svelte` }).js.code
        .replaceAll("'svelte/internal/server'", JSON.stringify(import.meta.resolve('svelte/internal/server')))
        .replaceAll("'@eleoptics/plots'", '"./plots.js"').replaceAll("'./interact.svelte.js'", '"./interact.js"').replaceAll("'./theme.svelte.js'", '"./theme.js"');
      writeFileSync(join(dir, `${name}.js`), js);
      const Wrapper = (await import(pathToFileURL(join(dir, `${name}.js`)).href)).default;
      const props = { onhover() {}, onselect() {}, ...(name === 'Map2D' ? { values: [[0, 1], [1, 0]], extent: [-1, 1, -1, 1] } : {}) };
      const body = render(Wrapper, { props }).body;
      assert.doesNotMatch(body, /onhover|onselect/, `${name} hands a callback to the renderer`);
    }
    assert.match(read('BarPlot'), /axes: \{ y: /, 'BarPlot axes are not its y spec');
    assert.match(read('Map2D'), /use:hover=\{\{[^}]*values/, 'Map2D does not pass its values to the hover action');
    assert.match(read('Map2D'), /axes: \{.*\bvalue: .*\(props\)\.value/, 'Map2D axes do not carry its value axis');
    assert.match(read('Layout2D'), /axes: \{ x: \{ unit: 'mm' \}, y: \{ unit: 'mm' \} \}/, 'Layout2D axes are not mm');
    // no canvas takes the hover action: it sits on the typed div only
    assert.doesNotMatch(read('Map2D'), /<canvas[^>]*use:hover/, 'the sample canvas takes the hover action');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('wrappers and the hover action type onselect without null (#908)', () => {
  const dir = new URL('../../packages/plots-svelte/src/lib/', import.meta.url);
  for (const f of ['CurvePlot', 'SpotDiagram', 'BarPlot', 'Map2D', 'Layout2D'].map((n) => `${n}.svelte`).concat('interact.svelte.js')) {
    const src = readFileSync(new URL(f, dir), 'utf8');
    assert.match(src, /onselect\??: \(event: import\('@eleoptics\/plots'\)\.SelectEvent\) => void|InteractOptions\} \[opts\]/, `${f} does not type onselect`);
    assert.doesNotMatch(src, /SelectEvent \| null/, `${f} types onselect with | null`);
  }
});

// Plan #1193 M2 (issue #1255). oracle: closed-form (the wrapper hands every prop, `view` included, to layout3D from the ./layout3d entry; the docs name the entry, `view` and the three peer).
test('Layout3D passes view through and the docs describe the layout3d entry', () => {
  const root = new URL('../../', import.meta.url);
  const src = readFileSync(new URL('packages/plots-svelte/src/lib/Layout3D.svelte', root), 'utf8');
  assert.match(src, /from '@eleoptics\/plots\/layout3d'/, 'Layout3D does not import the layout3d entry');
  assert.match(src, /layout3D\(canvas, \{ \.\.\.props \}\)/, 'Layout3D does not pass its props (view included) to layout3D');
  assert.doesNotMatch(src, /flat-shaded/, 'Layout3D still says flat-shaded');
  const plots = readFileSync(new URL('packages/plots/README.md', root), 'utf8');
  assert.doesNotMatch(plots, /import \{[^}]*layout3D[^}]*\} from '@eleoptics\/plots';/, 'plots README imports layout3D from the main entry');
  assert.match(plots, /@eleoptics\/plots\/layout3d/, 'plots README does not name the layout3d entry');
  assert.match(plots, /`view`/, 'plots README does not describe view');
  assert.match(plots, /three/, 'plots README does not name the three peer');
  const d3 = readFileSync(new URL('packages/plots/src/layout3d.d.ts', root), 'utf8');
  for (const [name, text] of [['plots README', plots], ['layout3d.d.ts', d3]]) {
    assert.match(text, /yaw 70/, name + ' does not name the default yaw 70');
    assert.match(text, /pitch -15/, name + ' does not name the default pitch -15');
    assert.doesNotMatch(text, /-38|pitch 16/, name + ' still names the old -38 or 16 angles');
  }
  const svelte = readFileSync(new URL('packages/plots-svelte/README.md', root), 'utf8');
  assert.match(svelte, /`view`/, 'plots-svelte README does not describe view');
  assert.match(svelte, /three/, 'plots-svelte README does not name the three peer');
  // `changeset version` moves the text to the CHANGELOG and deletes the file
  const pending = new URL('.changeset/layout3d-typed.md', root);
  const cs = readFileSync(existsSync(pending) ? pending : new URL('packages/plots-svelte/CHANGELOG.md', root), 'utf8');
  assert.match(cs, /@eleoptics\/plots\/layout3d/, 'changeset does not name the layout3d entry');
  assert.match(cs, /eleo-layout3d\.js/, 'changeset does not name the IIFE');
  assert.match(cs, /optional peer/, 'changeset does not name three as an optional peer');
  assert.match(cs, /yaw 70, pitch -15/, 'changeset does not name the default angles');
});

// Plan #1193, item #1280 (CR #1267 "Subpath"). oracle: spec (Layout3D leaves the index for ./layout3d, so an app of 2D wrappers needs no three).
// The scratch bundle follows every import in the package's .svelte and .js files (a .svelte file is read for its import lines only) and fails on `three`.
test('Layout3D lives at plots-svelte/layout3d, not in the index', async () => {
  const root = new URL('../../', import.meta.url);
  const pkg = JSON.parse(readFileSync(new URL('packages/plots-svelte/package.json', root), 'utf8'));
  assert.ok(pkg.exports['./layout3d'], 'exports has no ./layout3d');
  assert.match(pkg.exports['./layout3d'].default, /layout3d\.js$/, './layout3d does not point at layout3d.js');
  const lib = new URL('packages/plots-svelte/src/lib/', root);
  const index = readFileSync(new URL('index.js', lib), 'utf8');
  assert.doesNotMatch(index, /Layout3D/, 'the index still exports Layout3D');
  assert.match(readFileSync(new URL('layout3d.js', lib), 'utf8'), /export \{ default as Layout3D \} from '\.\/Layout3D\.svelte'/, './layout3d does not export Layout3D');
  const { build } = await import('esbuild');
  const plugin = {
    name: 'scratch',
    setup(b) {
      b.onResolve({ filter: /^three$/ }, () => ({ errors: [{ text: 'three is not installed' }] }));
      b.onResolve({ filter: /^@eleoptics\/plots\/layout3d$/ }, () => ({ path: new URL('packages/plots/src/layout3d.js', root).pathname }));
      b.onResolve({ filter: /^@eleoptics\/plots-svelte$/ }, () => ({ path: new URL('index.js', lib).pathname }));
      b.onResolve({ filter: /^@eleoptics\/plots-svelte\/layout3d$/ }, () => ({ path: new URL('layout3d.js', lib).pathname }));
      b.onResolve({ filter: /^@eleoptics\// }, (a) => ({ path: a.path, external: true }));
      b.onLoad({ filter: /\.svelte$/ }, (a) => ({ loader: 'js', contents: (readFileSync(a.path, 'utf8').match(/^\s*import .*;$/gm) || []).concat('export default 0;').join('\n') }));
    },
  };
  const run = (entry) => build({ stdin: { contents: entry, resolveDir: new URL('.', import.meta.url).pathname }, bundle: true, write: false, format: 'esm', logLevel: 'silent', plugins: [plugin] });
  await run("import { Map2D } from '@eleoptics/plots-svelte'; console.log(Map2D);");
  await assert.rejects(run("import { Layout3D } from '@eleoptics/plots-svelte/layout3d'; console.log(Layout3D);"), /three is not installed/, './layout3d does not reach three');
});
