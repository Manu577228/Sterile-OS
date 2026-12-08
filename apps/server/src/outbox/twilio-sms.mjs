import { randomUUID } from 'node:crypto';
import express from 'express';
import twilio from 'twilio';
import { readSmsConfig, runSmsOnce, normalizeSmsState, smsSidPattern, uuidPattern } from './sms-worker.mjs';

export class SmsRepository {
  constructor(pool) { this.pool = pool; }
  async claim(config) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      // Serialize the lifetime five-attempt budget per explicitly configured session.
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 61714))', [config.sessionId]);
      const result = await client.query(`
        WITH candidate AS (
          SELECT o.id FROM sterile.outbox_events o
          JOIN sterile.staff_requests q ON q.id::text = o.payload ->> 'requestId'
          WHERE o.transport = 'mock' AND o.status = 'pending' AND o.attempts = 0
            AND o.event_type = 'staff.review_requested' AND o.payload ->> 'synthetic' = 'true'
            AND q.session_id = ($1::text)::uuid AND o.payload ->> 'sessionId' = $1::text
            AND q.status = 'pending' AND o.created_at >= $2::timestamptz
            AND o.available_at <= clock_timestamp()
            AND (SELECT count(*) FROM sterile.outbox_events x
              WHERE x.transport = 'twilio_sms' AND x.payload ->> 'sessionId' = $1::text) < 5
          ORDER BY o.created_at, o.id FOR UPDATE OF o SKIP LOCKED LIMIT 1
        )
        UPDATE sterile.outbox_events o SET transport='twilio_sms', status='processing',
          attempts=o.attempts+1, sms_state='submitting', lease_token=$3::uuid,
          lease_owner='twilio-sms-demo', locked_until=clock_timestamp()+interval '24 hours',
          last_error_code=NULL
        FROM candidate c WHERE o.id=c.id RETURNING o.id
      `, [config.sessionId, config.since, randomUUID()]);
      await client.query('COMMIT');
      return result.rows[0] ?? null;
    } catch (error) {
      await client.query('ROLLBACK').catch(()=>{});
      throw error;
    } finally { client.release(); }
  }
  async isOpen(job) {
    const r = await this.pool.query(`
      SELECT 1 FROM sterile.outbox_events o
      JOIN sterile.staff_requests q ON q.id::text=o.payload->>'requestId'
      WHERE o.id=$1::uuid AND o.transport='twilio_sms' AND o.status='processing'
        AND o.sms_state='submitting' AND q.status='pending'
    `, [job.id]);
    return r.rowCount === 1;
  }
  async markUncertain(id, state) {
    if (!['unknown','suppressed'].includes(state)) throw new Error('Invalid SMS outcome');
    await this.pool.query(`
      UPDATE sterile.outbox_events SET status='failed', sms_state=$2,
        last_error_code=CASE WHEN $2='suppressed' THEN 'REQUEST_CLOSED' ELSE 'SMS_DELIVERY_UNKNOWN' END,
        lease_token=NULL, lease_owner=NULL, locked_until=NULL
      WHERE id=$1::uuid AND transport='twilio_sms' AND status='processing'
        AND sms_state='submitting' AND sms_sid IS NULL
    `, [id,state]);
  }
  async expire(sessionId) {
    await this.pool.query(`
      UPDATE sterile.outbox_events SET status='failed', sms_state='unknown',
        last_error_code='SMS_DELIVERY_UNKNOWN', lease_token=NULL, lease_owner=NULL, locked_until=NULL
      WHERE transport='twilio_sms' AND status='processing' AND payload->>'sessionId'=$1
        AND locked_until<=clock_timestamp()
    `, [sessionId]);
  }
  async record(id, sid, state) {
    if (!uuidPattern.test(id) || !smsSidPattern.test(sid) || !normalizeSmsState(state)) return;
    // Single atomic transition. Duplicate/out-of-order callbacks cannot downgrade
    // terminal states or overwrite a different SID. A signed late terminal callback
    // may resolve an uncertain submission; no uncertain job is ever resent.
    await this.pool.query(`
      UPDATE sterile.outbox_events SET sms_sid=$2, sms_state=$3,
        status=CASE WHEN $3='delivered' THEN 'delivered'
                    WHEN $3 IN ('failed','undelivered') THEN 'failed' ELSE 'processing' END,
        delivered_at=CASE WHEN $3='delivered' THEN clock_timestamp() ELSE NULL END,
        provider_receipt=CASE WHEN $3='delivered' THEN $2 ELSE NULL END,
        last_error_code=CASE WHEN $3 IN ('failed','undelivered') THEN 'SMS_PROVIDER_FAILURE' ELSE NULL END,
        lease_token=CASE WHEN $3 IN ('delivered','failed','undelivered') THEN NULL ELSE lease_token END,
        lease_owner=CASE WHEN $3 IN ('delivered','failed','undelivered') THEN NULL ELSE lease_owner END,
        locked_until=CASE WHEN $3 IN ('delivered','failed','undelivered') THEN NULL ELSE locked_until END
      WHERE id=$1::uuid AND transport='twilio_sms' AND (sms_sid IS NULL OR sms_sid=$2)
        AND ((status='processing' AND
          CASE $3 WHEN 'accepted' THEN 1 WHEN 'queued' THEN 2 WHEN 'sending' THEN 3 WHEN 'sent' THEN 4 ELSE 5 END
          >= CASE sms_state WHEN 'accepted' THEN 1 WHEN 'queued' THEN 2 WHEN 'sending' THEN 3 WHEN 'sent' THEN 4 ELSE 0 END)
          OR (status='failed' AND sms_state='unknown' AND $3 IN ('delivered','failed','undelivered')))
    `, [id,sid,state]);
  }
}

export function startTwilioSms(app, pool) {
  const config = readSmsConfig(process.env);
  if (!config) return () => {};
  const repository = new SmsRepository(pool);
  const client = twilio(config.accountSid, config.authToken, {timeout:10000, autoRetry:false});
  app.post('/twilio/sms/status/:id', express.urlencoded({extended:false,limit:'16kb',parameterLimit:100}), async (req,res) => {
    res.setHeader('Cache-Control','no-store');
    const signature = req.get('X-Twilio-Signature');
    if (!req.is('application/x-www-form-urlencoded') || !uuidPattern.test(req.params.id) ||
        req.originalUrl !== '/twilio/sms/status/' + req.params.id ||
        !signature || !twilio.validateRequest(config.authToken,signature,config.origin+req.originalUrl,req.body) ||
        req.body?.AccountSid !== config.accountSid) return res.sendStatus(403);
    const state = normalizeSmsState(req.body.MessageStatus);
    const sid = req.body.MessageSid;
    if (!state || !smsSidPattern.test(typeof sid === 'string' ? sid : '')) return res.sendStatus(400);
    try { await repository.record(req.params.id,sid,state); return res.sendStatus(204); }
    catch { return res.sendStatus(503); }
  });
  let stopped=false, timer, busy=false;
  async function tick() {
    if (stopped || busy) return;
    busy=true;
    try {
      await runSmsOnce({repository,config,send: options=>client.messages.create(options)});
    } catch { console.error('[SMS] Worker cycle failed; no automatic resend of claimed jobs'); }
    finally {
      busy=false;
      if (!stopped) timer=setTimeout(tick,5000);
    }
  }
  // Delay polling until application startup. No sends when disabled.
  timer=setTimeout(tick,5000);
  return () => { stopped=true; clearTimeout(timer); };
}
