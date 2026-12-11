import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseVoiceIntent } from '../dist/ai/intents/intent-contract.js';
import { evaluateIntent } from '../dist/ai/safety/intent-gateway.js';

test('spoken capture and correction lot formatting preserves catalog identifiers', () => {
  for (const lot of ['8842 A', '8842a', '8842 - a', '8842-A']) {
    const input = {intent:'capture',size:4,lot};
    assert.equal(parseVoiceIntent(input).lot, '8842-A');
    assert.equal(evaluateIntent(input,'surgeon',0).status,'proposal');
  }
  assert.equal(parseVoiceIntent({intent:'correct',size:5,lot:'8849 b'}).lot,'8849-B');
});

test('missing or wrong details and unauthorized roles do not become proposals', () => {
  for (const lot of ['8842','8843A','8842B',null]) {
    assert.notEqual(evaluateIntent({intent:'capture',size:4,lot},'surgeon',0).status,'proposal');
  }
  assert.notEqual(evaluateIntent({intent:'capture',size:5,lot:'8842 A'},'surgeon',0).status,'proposal');
  assert.notEqual(evaluateIntent({intent:'capture',size:4,lot:'8842 A'},'observer',0).status,'proposal');
});
