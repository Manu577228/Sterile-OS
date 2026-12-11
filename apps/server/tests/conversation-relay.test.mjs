import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRelaySession, textFrames } from '../src/twilio/relay-session.mjs';
const sid = 'CA' + 'a'.repeat(32);
const account = 'AC' + 'b'.repeat(32);
const setup = { type:'setup', accountSid:account, callSid:sid, customParameters:{relayTicket:'ticket'} };
const prompt = voicePrompt => ({type:'prompt', voicePrompt, last:true});
const capture = {intent:'capture', size:4, lot:'8842-A'};
function fixture(overrides = {}) {
  const sent = [], staged = [];
  let closed = false;
  const session = createRelaySession({
    accountSid:account, consumeTicket:(c,t)=>c===sid&&t==='ticket',
    validateCall:async()=>true, interpret:async()=>capture,
    stage:async(c,i)=>{staged.push([c,i]);return {staged:true,executed:false};},
    format:()=> 'Please clarify.', send:f=>sent.push(f), close:()=>{closed=true;},
    ...overrides,
  });
  return {session,sent,staged,isClosed:()=>closed};
}
test('text frames preserve words and mark final token',()=>{
  const frames=textFrames('Hello. Please review.');
  assert.equal(frames.map(f=>f.token).join(''),'Hello. Please review.');
  assert.deepEqual(frames.map(f=>f.last),[false,true]);
});
test('authenticated final prompt stages but never executes',async()=>{
  const f=fixture(); await f.session.receive(setup);
  await f.session.receive({...prompt('capture'),last:false});
  assert.equal(f.staged.length,0);
  await f.session.receive(prompt('capture size 4 lot 8842-A'));
  assert.deepEqual(f.staged,[[sid,capture]]);
  assert.match(f.sent.map(f=>f.token).join(''),/human approval/);
});
test('wrong account or ticket closes before staging',async()=>{
  for(const bad of [{...setup,accountSid:'wrong'},{...setup,customParameters:{relayTicket:'bad'}}]){
    const f=fixture();await f.session.receive(bad);await f.session.receive(prompt('capture'));
    assert.equal(f.isClosed(),true);assert.equal(f.staged.length,0);
  }
});
test('unpaired setup closes and prompt before setup cannot stage',async()=>{
  const f=fixture({validateCall:async()=>false});await f.session.receive(prompt('capture'));await f.session.receive(setup);
  assert.equal(f.isClosed(),true);assert.equal(f.staged.length,0);
});
test('interrupt during interpretation prevents stale staging and speech',async()=>{
  let resolve, entered;
  const started=new Promise(r=>{entered=r;});
  const f=fixture({interpret:()=>{entered();return new Promise(r=>{resolve=r;});}});
  await f.session.receive(setup);const pending=f.session.receive(prompt('capture'));
  await started;await f.session.receive({type:'interrupt'});resolve(capture);await pending;
  assert.equal(f.staged.length,0);assert.equal(f.sent.length,0);
});
test('authorization revocation before proposal prevents staging',async()=>{
  let checks=0;const f=fixture({validateCall:async()=>++checks<3});
  await f.session.receive(setup);await f.session.receive(prompt('capture'));
  assert.equal(f.isClosed(),true);assert.equal(f.staged.length,0);
});
test('follow-up status and cancel do not stage a second proposal',async()=>{
  const f=fixture();await f.session.receive(setup);await f.session.receive(prompt('capture'));
  await f.session.receive(prompt('what now'));await f.session.receive(prompt('cancel'));
  assert.equal(f.staged.length,1);
  assert.match(f.sent.map(f=>f.token).join(''),/Reject any pending proposal/);
});
test('unsupported and clarification responses cannot stage',async()=>{
  for(const intent of ['unsupported','clarify','query_status']){
    const f=fixture({interpret:async()=>({intent})});await f.session.receive(setup);await f.session.receive(prompt('question'));
    assert.equal(f.staged.length,0);assert.ok(f.sent.length);
  }
});
test('interruption during staging cannot execute or falsely say it was canceled',async()=>{
  let resolve, entered;
  const started=new Promise(r=>{entered=r;});
  const f=fixture({stage:()=>{entered();return new Promise(r=>{resolve=r;});}});
  await f.session.receive(setup);const pending=f.session.receive(prompt('capture'));
  await started;await f.session.receive({type:'interrupt'});resolve({staged:true,executed:false});await pending;
  assert.equal(f.sent.length,0);await f.session.receive(prompt('what now'));
  assert.match(f.sent.map(f=>f.token).join(''),/proposal was prepared/);
});

test('call cleanup revokes a consumed binding exactly once',async()=>{
  const calls=[];const f=fixture({onFinish:id=>calls.push(id)});
  await f.session.receive(setup);f.session.finish();f.session.finish();
  assert.deepEqual(calls,[sid]);
});
test('invalid setup cannot revoke another call binding',async()=>{
  const calls=[];const f=fixture({onFinish:id=>calls.push(id)});
  await f.session.receive({...setup,customParameters:{relayTicket:'bad'}});
  f.session.finish();assert.deepEqual(calls,[]);
});
test('latest final prompt is processed after interrupting a busy classification',async()=>{
  let entered;const first=new Promise(r=>{entered=r;});
  let count=0;
  const f=fixture({interpret:(speech,{signal})=>{
    if(++count===1){entered();return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true}));}
    return Promise.resolve(capture);
  }});
  await f.session.receive(setup);const running=f.session.receive(prompt('old capture'));
  await first;await f.session.receive({type:'interrupt'});
  await f.session.receive(prompt('capture size 4 lot 8842-A'));await running;
  assert.equal(count,2);assert.equal(f.staged.length,1);
});
test('authorized status query uses read-only status provider and never stages',async()=>{
  const reads=[];const f=fixture({readStatus:async id=>{reads.push(id);return 'Synthetic record: review required.';}});
  await f.session.receive(setup);await f.session.receive(prompt('status'));
  assert.deepEqual(reads,[sid]);assert.equal(f.staged.length,0);
  assert.match(f.sent.map(f=>f.token).join(''),/review required/);
});

test('specific gateway rejections are spoken without implying execution', async () => {
  for (const [code, expected] of [
    ['CATALOG_MISMATCH', /synthetic demo catalog/],
    ['INVALID_INTENT', /details could not be validated/],
    ['INCOMPLETE_INSTRUCTION', /one complete instruction/],
    ['ROLE_FORBIDDEN', /role cannot request/],
    ['INVALID_TRANSITION', /current workflow state/],
  ]) {
    const f = fixture({stage:async()=>({staged:false,executed:false,code})});
    await f.session.receive(setup);
    await f.session.receive(prompt('capture size 4 lot 8842-A'));
    const reply = f.sent.map(frame=>frame.token).join('');
    assert.match(reply, expected);
    assert.match(reply, /No new record change was authorized/);
    assert.doesNotMatch(reply, /Your instruction is prepared/);
  }
});

test('common status wording bypasses classification and never stages', async () => {
  for (const question of ['What is the current implant status?', "What's the implant status?", 'status']) {
    const f = fixture({interpret: async () => { throw Error('unexpected classification'); }, readStatus: async () => 'A draft is awaiting verification.'});
    await f.session.receive(setup);
    await f.session.receive(prompt(question));
    assert.equal(f.staged.length, 0);
    const reply = f.sent.map(frame => frame.token).join('');
    assert.match(reply, /awaiting verification/);
    assert.match(reply, /No approval is required to read it/);
    assert.doesNotMatch(reply, /Review any pending proposal/);
  }
});
test('classified status uses read-only response, while revoked calls cannot read', async () => {
  const f = fixture({interpret: async () => ({intent:'query_status'}), readStatus: async () => 'No current implant draft.'});
  await f.session.receive(setup);
  await f.session.receive(prompt('how is the record doing'));
  assert.match(f.sent.map(frame => frame.token).join(''), /No approval is required to read it/);
  assert.equal(f.staged.length, 0);
  let checks=0, reads=0;
  const revoked=fixture({validateCall:async()=>++checks===1,readStatus:async()=>{reads++;return 'status';}});
  await revoked.session.receive(setup);
  await revoked.session.receive(prompt('status'));
  assert.equal(reads,0);
  assert.equal(revoked.isClosed(),true);
});
