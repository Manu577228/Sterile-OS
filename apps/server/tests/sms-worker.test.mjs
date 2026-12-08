import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSmsConfig, runSmsOnce, normalizeSmsState, SMS_BODY } from '../src/outbox/sms-worker.mjs';
const env={ENABLE_TWILIO_SMS:'true',TWILIO_SMS_RECIPIENT_CONSENT:'true',
  TWILIO_SMS_DEMO_SESSION_ID:'11111111-1111-4111-8111-111111111111',
  TWILIO_SMS_FROM:'+12025550100',TWILIO_SMS_DEMO_RECIPIENT:'+12025550101',
  TWILIO_SMS_START_AT:'2026-12-08T00:00:00Z',TWILIO_PUBLIC_URL:'https://demo.example',
  TWILIO_ACCOUNT_SID:'AC'+'a'.repeat(32),TWILIO_AUTH_TOKEN:'fake'};
const config=readSmsConfig(env);
const id='22222222-2222-4222-8222-222222222222';
const sid='SM'+'b'.repeat(32);
function fixture(overrides={}) {
  const calls=[];
  const repository={
    expire:async()=>{}, claim:async()=>({id}), isOpen:async()=>true,
    markUncertain:async(...a)=>calls.push(['uncertain',...a]),
    record:async(...a)=>calls.push(['record',...a]), ...overrides,
  };
  return {repository,calls,send:async args=>{calls.push(['send',args]);return {sid,status:'queued'};}};
}
test('disabled flag never configures transport',()=>assert.equal(readSmsConfig({}),null));
test('missing consent and invalid scope or numbers fail closed',()=>{
  for (const patch of [{TWILIO_SMS_RECIPIENT_CONSENT:'false'},{TWILIO_SMS_DEMO_SESSION_ID:'bad'},
    {TWILIO_SMS_DEMO_RECIPIENT:'bad'},{TWILIO_SMS_START_AT:''},{TWILIO_PUBLIC_URL:'http://demo.example'}])
    assert.throws(()=>readSmsConfig({...env,...patch}));
});
test('one approved synthetic job sends fixed body to configured recipient',async()=>{
  const f=fixture();
  assert.equal(await runSmsOnce({...f,config}),'submitted');
  assert.deepEqual(f.calls,[['send',{from:config.from,to:config.to,body:SMS_BODY,
    statusCallback:config.origin+'/twilio/sms/status/'+id}],['record',id,sid,'queued']]);
});
test('empty queue sends nothing',async()=>{
  const f=fixture({claim:async()=>null});
  assert.equal(await runSmsOnce({...f,config}),'idle');assert.deepEqual(f.calls,[]);
});
test('closed request is suppressed before external call',async()=>{
  const f=fixture({isOpen:async()=>false});
  assert.equal(await runSmsOnce({...f,config}),'suppressed');
  assert.deepEqual(f.calls,[['uncertain',id,'suppressed']]);
});
test('timeout is uncertain and never retried within a worker cycle',async()=>{
  const f=fixture();let count=0;
  assert.equal(await runSmsOnce({...f,config,send:async()=>{count++;throw Error('timeout');}}),'unknown');
  assert.equal(count,1);assert.deepEqual(f.calls,[['uncertain',id,'unknown']]);
});
test('invalid provider receipt is not treated as delivery',async()=>{
  const f=fixture();
  assert.equal(await runSmsOnce({...f,config,send:async()=>({sid:'bad',status:'delivered'})}),'unknown');
  assert.deepEqual(f.calls,[['uncertain',id,'unknown']]);
});
test('normalize provider states without equating sent and delivered',()=>{
  assert.equal(normalizeSmsState('sent'),'sent');assert.equal(normalizeSmsState('delivered'),'delivered');
  assert.equal(normalizeSmsState('incoming'),null);
});
