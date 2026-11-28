import { createPublicKey, verify } from 'node:crypto';

export async function checkDomainFixtures(assert, fixture, url) {
  function get(path, scene = fixture.initialScene) {
    return (fixture.scenes[scene].routes['GET ' + path] ?? fixture.routes['GET ' + path]).body;
  }
  function post(path, body, options = {}) {
    return fetch(url + path, { method: 'POST', headers: {'content-type':'application/json'},
      body: JSON.stringify(body), ...options });
  }
  function keyed(keys, kid) {
    return createPublicKey({ key: keys.find(key => key.kid === kid), format: 'jwk' });
  }
  function unpack(jwt, keys) {
    const [header, claims, signature] = jwt.split('.');
    const {kid} = JSON.parse(Buffer.from(header,'base64url'));
    assert.ok(verify(null,Buffer.from(header+'.'+claims),keyed(keys,kid),Buffer.from(signature,'base64url')));
    return JSON.parse(Buffer.from(claims,'base64url'));
  }

  const issuers = get('/oidc/issuers');
  const rows = get('/oidc/logins');
  const entries = rows.map(row=>unpack(row.jwt,issuers.flatMap(item=>item.keys)));
  assert.equal(entries.filter(row=>row.sid==='sid-17').length,4);
  assert.equal(new Set(entries.map(row=>row.iss)).size,2);
  const delayed = get('/oidc/logins','returned').map(row=>unpack(row.jwt,issuers[0].keys));
  const notice = unpack(get('/oidc/logout','subject')[0],issuers[0].keys);
  assert.ok(delayed[0].event_seq < notice.event_seq && notice.event_seq < delayed[1].event_seq);
  await post('/__partner/scene',{scene:'subject'});
  const ids={deliveryId:'fixture-delivery',localSessionId:'fixture-site-session'};
  const reply=await post('/sites/reading/logout',ids).then(r=>r.json());
  assert.equal(reply.found,true);
  assert.deepEqual(await post('/sites/reading/receipt',ids).then(r=>r.json()),reply);
  assert.equal((await post('/sites/classes/receipt',ids).then(r=>r.json())).found,false);
}
