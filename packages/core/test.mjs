import test from 'node:test';import assert from 'node:assert/strict';import {initial,apply} from './dist/index.js';
const go=(s,type)=>apply(s,{type,expectedVersion:s.revision});
test('correction invalidates verification and blocks conflict commit',()=>{let s=go(initial(),'capture');s=go(s,'verify');s=go(s,'correct');assert.equal(s.draft.status,'draft');assert.throws(()=>go(s,'confirm'));s=go(s,'verify');assert.equal(s.draft.status,'review_required');assert.throws(()=>go(s,'confirm'));s=go(s,'dispatch');s=go(s,'acknowledge');assert.equal(s.acknowledged,1)});
test('stale command rejected',()=>{let s=go(initial(),'capture');assert.throws(()=>apply(s,{type:'correct',expectedVersion:0}))});
test('documented record cannot be overwritten',()=>{let s=go(go(go(initial(),'capture'),'verify'),'confirm');assert.throws(()=>go(s,'correct'));assert.throws(()=>go(s,'capture'))});
