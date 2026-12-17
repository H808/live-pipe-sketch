import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('../www/index.html');
const bundle = read('../www/native.js');
const service = '0000fff0-0000-1000-8000-00805f9b34fb';
const channel = '0000fff1-0000-1000-8000-00805f9b34fb';

test('only the packaged page loads the adapter, before v2', () => {
  assert.equal(html, read('../../v2/index.html').replace('<script>', '<script src="native.js"></script>\n<script>'));
});

// Run the actual bundle and BleClient. Replace only the iOS end of the bridge.
function shell(useNative = true) {
  const calls = [], listeners = {}, shots = [], elements = {}, messages = [];
  const methods = {
    BluetoothLe: ['initialize', 'requestDevice', 'connect', 'startNotifications', 'stopNotifications',
      'disconnect', 'addListener', 'removeListener'],
    Filesystem: ['writeFile', 'rmdir'],
    Share: ['share'],
  };
  const context = vm.createContext({
    webkit: { messageHandlers: { bridge: {} } },
    Capacitor: {
      PluginHeaders: Object.entries(methods).map(([name, list]) => ({
        name, methods: list.map(name => ({ name, rtype: name === 'addListener' ? 'callback' : 'promise' })),
      })),
      nativeCallback(plugin, method, { eventName }, cb) { listeners[eventName] = cb; return eventName; },
      async nativePromise(plugin, method, options) {
        calls.push({ plugin, method, options });
        if (method === 'requestDevice') return { deviceId: 'test', name: 'L7' };
        if (method === 'writeFile') return { uri: 'file:///cache/' + options.path };
      },
    },
    FileReader: class {
      async readAsDataURL(file) {
        this.result = 'data:;base64,' + Buffer.from(await file.arrayBuffer()).toString('base64');
        this.onload();
      }
    },
    crypto, TextDecoder, File, Blob, atob, console, navigator: {},
    $: id => elements[id] ??= { dataset: {} },
    drawerOpen: false, beep() {}, addEventListener() {}, fmt: String,
    takeShot: (...args) => shots.push(args), toast: message => messages.push(message),
    setTimeout(fn) { context.timer = fn; }, clearTimeout() { context.timer = null; },
    S: { name: 'Pipe A', id: 'a', line: {}, legs: [] }, bom: () => [], photosOf: async () => [],
    sheetSVG: () => '<svg/>', sheetDXF: () => 'DXF',
  });
  context.window = context.self = context.top = context;
  if (useNative) vm.runInContext(bundle, context);
  // Exercise the v2 handlers without starting the drawing UI.
  const section = (start, end) => html.slice(html.indexOf(start), html.indexOf(end, html.indexOf(start)));
  vm.runInContext([
    section('const UNIT=', 'const srcName='),
    section('const native=window.LpsNative', 'function fake('),
    section('function fileBase()', 'function sheetPNG()'),
    'async function sheetPNG(){return new Blob(["PNG"])}',
    section('async function doExport(', "$('fopen').addEventListener"),
  ].join('\n'), context);
  return { context, calls, listeners, shots, elements, messages };
}

test('L7 notifications feed the log and shot tray, reconnect and stop', async () => {
  const { context, calls, listeners, shots, elements } = shell();
  await context.connect(false);
  assert.equal(elements.ls.textContent, 'Laser on');
  assert.deepEqual(calls.map(c => c.method), ['initialize', 'requestDevice', 'connect', 'startNotifications']);
  assert.deepEqual(structuredClone(calls[1].options), { namePrefix: 'L7', services: [service] });
  assert.equal(calls[3].options.service, service);
  assert.equal(calls[3].options.characteristic, channel);
  const notify = listeners['notification|test|' + service + '|' + channel];
  for (const part of ['MS\r\nSP:5.', '56:ft\r\nRT:13:in\nDI:1']) notify({ value: Buffer.from(part).toString('hex') });
  assert.deepEqual(shots, [[5.56 * 12, 'SP', 'SP:5.56:ft']]);
  assert.match(elements.rawb.textContent, /  MS\n.*SP:5\.56:ft/);
  assert.equal(elements.live.textContent, 'live 13');
  listeners['disconnected|test']();
  assert.equal(elements.ls.textContent, 'Reconnecting…');
  await context.timer();
  assert.equal(elements.ls.textContent, 'Laser on');
  assert.equal(calls.filter(c => c.method === 'requestDevice').length, 1);
  listeners['notification|test|' + service + '|' + channel]({ value: Buffer.from('2:in\n').toString('hex') });
  context.disconnect();
  await new Promise(resolve => setImmediate(resolve));
  notify({ value: Buffer.from('SP:8:ft\n').toString('hex') });
  assert.equal(shots.length, 1);
  assert.equal(elements.ls.textContent, 'Laser off');
  assert.deepEqual(calls.slice(-2).map(c => c.method), ['stopNotifications', 'disconnect']);
});

test('canceled picker and lost subscription allow another connection', async () => {
  const { context, elements, listeners } = shell();
  const bridge = context.Capacitor;
  const original = bridge.nativePromise;
  bridge.nativePromise = async (plugin, method, options) => {
    if (method === 'requestDevice') throw new Error('requestDevice cancelled.');
    return original(plugin, method, options);
  };
  await context.connect(false);
  assert.equal(elements.ls.textContent, 'No laser picked');
  bridge.nativePromise = async (plugin, method, options) => {
    if (method === 'startNotifications') listeners['disconnected|test']();
    return original(plugin, method, options);
  };
  await context.connect(false);
  assert.equal(elements.ls.textContent, 'Laser error');
  bridge.nativePromise = original;
  await context.connect(false);
  assert.equal(elements.ls.textContent, 'Laser on');
});

test('browser keeps its L7 picker and reads just the DataView slice', async () => {
  const { context, shots } = shell(false);
  let options, onData;
  const chr = { addEventListener(type, fn) { onData = fn; }, async startNotifications() {} };
  const gatt = { async connect() { return this; }, async getPrimaryService() { return this; }, async getCharacteristic() { return chr; } };
  context.navigator.bluetooth = { async requestDevice(opts) { options = opts; return { gatt, addEventListener() {} }; } };
  await context.connect(false);
  assert.deepEqual(structuredClone(options), { filters: [{ namePrefix: 'L7' }], optionalServices: [service] });
  const bytes = new TextEncoder().encode('xDI:9:in\ny');
  onData({ target: { value: new DataView(bytes.buffer, 1, bytes.length - 2) } });
  assert.deepEqual(shots, [[9, 'DI', 'DI:9:in']]);
});

test('native exports stage each file, share its URI and clear the cache folder', async () => {
  const { context, calls, messages } = shell();
  for (const type of ['png', 'svg', 'dxf', 'csv', 'json']) {
    await context.doExport(type);
    const [write, share, clean] = calls.splice(0);
    assert.equal(write.method, 'writeFile');
    assert.equal(write.options.directory, 'CACHE');
    assert.ok(write.options.path.endsWith('.' + type));
    assert.ok(Buffer.from(write.options.data, 'base64').length);
    assert.equal(share.plugin, 'Share');
    assert.equal(share.options.files[0], 'file:///cache/' + write.options.path);
    assert.equal(clean.method, 'rmdir');
    assert.equal(clean.options.path, write.options.path.split('/')[0]);
  }
  assert.deepEqual(messages, []);
});

test('native Print shares a PNG and cancellation still clears staged files', async () => {
  const { context, calls, messages } = shell();
  const original = context.Capacitor.nativePromise;
  context.Capacitor.nativePromise = async (plugin, method, options) => {
    if (method === 'share') throw new Error('Share canceled');
    return original(plugin, method, options);
  };
  await context.doExport('print');
  assert.match(calls[0].options.path, /\.png$/);
  assert.equal(calls.at(-1).method, 'rmdir');
  assert.deepEqual(messages, []);
});

test('service worker stays off for capacitor://localhost, even if the adapter failed', () => {
  const line = html.split('\n').find(s => s.includes('navigator.serviceWorker.register('));
  for (const [protocol, native, expected] of [['capacitor:', {}, 0], ['capacitor:', null, 0], ['https:', null, 1], ['http:', null, 1]]) {
    let count = 0;
    vm.runInNewContext(line, { native, location: { protocol, hostname: 'localhost' }, window: {},
      navigator: { serviceWorker: { register() { count++; return Promise.resolve(); } } }, renderTop() {} });
    assert.equal(count, expected);
  }
});
