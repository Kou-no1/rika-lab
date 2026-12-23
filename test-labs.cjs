const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = (file) => fs.readFileSync(file, 'utf8');
const shell = read('bench.js');
const groups = vm.runInNewContext('(' + shell.match(/const groups=(\{[^}]*\})/)[1] + ')');
const ids = Object.values(groups).flat();
const scripts = [...read('index.html').matchAll(/<script[^>]* src="([^"]+)"/g)].map((m) => m[1]);
const cache = JSON.parse(
  read('sw.js')
    .match(/const FILES=(\[[^\]]*\])/)[1]
    .replaceAll("'", '"'),
);

test('each grouped lab has exactly one factory and a core definition', () => {
  assert.equal(new Set(ids).size, ids.length);
  const definitions = [];
  for (const id of ids) {
    assert.ok(require('./core').experiments[id], id);
    vm.runInNewContext(read('labs/' + id + '.js'), {
      BenchLabs: {
        define(key, factory) {
          assert.equal(key, id);
          assert.equal(typeof factory, 'function');
          definitions.push(key);
        },
      },
    });
  }
  assert.deepEqual(definitions, ids);
});

test('versioned scripts are cached under their exact URLs', () => {
  assert.ok(scripts.length);
  for (const url of scripts) {
    assert.match(url, /\?v=0\.41\.0$/);
    assert.ok(cache.includes(url), url);
  }
  assert.match(read('sw.js'), /manabitane-s04-v0410/);
  assert.match(read('index.html'), /v0\.41\.0/);
});

test('all lab scripts load once between kit and shell in dependency order', () => {
  const names = scripts.map((url) => url.split('?')[0]);
  const kit = names.indexOf('./labs/kit.js');
  const last = names.indexOf('./bench.js');
  const common = ['optics', 'piston'].map((name) => names.indexOf('./labs/' + name + '-common.js'));
  assert.ok(kit >= 0 && common.every((i) => i > kit));
  for (const file of fs.readdirSync('labs')) {
    const path = './labs/' + file;
    const i = names.indexOf(path);
    assert.ok(i >= kit && i < last && names.lastIndexOf(path) === i, file);
    assert.ok(cache.includes(scripts[i]), file);
    if (ids.includes(file.slice(0, -3))) assert.ok(i > Math.max(...common), file);
  }
});

test('bench shell has no experiment-specific dispatch', () => {
  assert.doesNotMatch(shell, /\bid\s*===/);
  const shared = shell.replace(/const groups=\{[^}]*\}/, '');
  for (const id of ids) assert.ok(!shared.includes("'" + id + "'"), id);
});
