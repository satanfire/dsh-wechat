import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('client plugin registers the settings section and its icon slot', async () => {
  const source = await readFile(new URL('../client.js', import.meta.url), 'utf8');
  let definition;
  const window = { __ModuleLoader__: { load(value) { definition = value; } } };
  new Function('window', source)(window);
  assert.equal(definition.id, '@satanfire/dsh-wechat');
  const React = { createElement: (...args) => args };
  const slots = [];
  const locales = [];
  const plugin = definition.factory(name => {
    assert.equal(name, 'react');
    return React;
  });
  plugin.apply({
    effect(fn) { return fn(); },
    locale: {
      register(ns, locale) { locales.push([ns, locale]); return () => {}; },
    },
    slots: {
      inject(name, callback) { assert.match(name, /^settings\.section(\.icon)?$/); callback(); },
      register(options, component) { slots.push({ options, component }); return () => {}; },
    },
  });
  assert.deepEqual(locales, [['dsh-wechat', 'en'], ['dsh-wechat', 'zh']]);
  assert.deepEqual(slots.map(({ options }) => [options.name, options.id]),
    [['settings.section', 'dsh-wechat'], ['settings.section.icon', 'dsh-wechat']]);
  const icon = slots[1].component({ size: 16, active: false });
  assert.equal(icon[0], 'svg');
  assert.equal(icon[1].width, 16);
  assert.equal(source.includes('MutationObserver'), false);
});
