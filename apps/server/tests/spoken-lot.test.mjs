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

import { normalizeTelephoneLot, reconcileTelephoneLot } from '../src/twilio/telephone-intelligence.mjs';

test('explicit phonetic suffixes normalize without assuming catalog values', () => {
  for (const lot of ['8842 Alpha', '8842 dash Alpha', '8842 letter Alfa', '8842-A']) {
    assert.equal(normalizeTelephoneLot(lot), '8842-A');
  }
  assert.equal(normalizeTelephoneLot('8849 Bravo'), '8849-B');
  assert.equal(normalizeTelephoneLot('8842 Bravo'), '8842-B');
  assert.equal(normalizeTelephoneLot('8842'), '8842');
  assert.equal(reconcileTelephoneLot('8849', 'correct size five lot 8849 Bravo'), '8849-B');
  assert.equal(reconcileTelephoneLot('8849', 'correct size five lot 8849'), '8849');
  assert.equal(reconcileTelephoneLot('8849-A', 'correct size five lot 8849 Bravo'), '8849-A');
  assert.equal(reconcileTelephoneLot('8849', 'correct size five lot 8848 Bravo'), '8849');
  assert.equal(reconcileTelephoneLot('8849', 'lot 8849 Bravo or lot 8849 Alpha'), '8849');
  assert.notEqual(evaluateIntent({intent:'capture',size:4,lot:normalizeTelephoneLot('8842 Bravo')},'surgeon',0).status,'proposal');
});
