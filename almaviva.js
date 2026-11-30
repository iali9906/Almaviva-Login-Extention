/* Login firmato con device binding, eseguito dal browser.
   Render firma soltanto (/sign-device, /sign-challenge): la chiave privata
   resta sul server. Le chiamate ad Almaviva partono da qui, dall'IP
   dell'utente, con gli header di spoofing come il BOT, così si evita il WAF
   che chiude le connessioni dagli IP datacenter di Render. */
(function (g) {
  'use strict';
  const _SRV = 'https://almaviva-login-server.onrender.com';
  const _KEY = ''; // = CLIENT_API_KEY su Render (vuoto se non impostata)

  // IP pubblici sintetici, inviati solo come X-Forwarded-For / X-Originating-IP.
  const _POOL = [
    '5.9.113.44', '5.45.207.30', '5.135.83.20', '31.13.64.35', '31.184.192.56',
    '37.28.157.7', '37.187.100.36', '46.4.100.82', '46.101.131.155', '62.109.8.100',
    '77.75.168.60', '78.46.82.190', '79.127.220.100', '80.67.100.190', '81.2.220.100',
    '82.102.16.100', '83.120.16.100', '84.104.16.100', '85.114.16.100', '86.110.220.100',
    '87.116.220.56', '88.100.220.56', '89.114.220.56', '91.108.4.200', '93.120.220.56',
    '94.125.220.56', '95.128.220.56', '109.126.220.56', '176.9.100.200', '178.154.56.100',
    '185.16.220.100', '188.174.56.100', '193.148.56.100', '194.150.56.100', '212.158.56.100',
    '213.150.56.100', '5.188.62.44', '31.220.1.210', '46.161.16.83', '62.122.64.78',
    '77.91.100.200', '78.128.10.200', '80.148.220.45', '82.148.220.18', '85.160.220.82',
    '89.162.56.18', '91.213.8.82', '176.136.56.100', '185.208.100.190', '194.206.100.190'
  ];
  let _PREV = '';
  function _ip() {
    const c = _POOL.filter((x) => x !== _PREV);
    const r = c[Math.floor(Math.random() * c.length)];
    _PREV = r;
    return r;
  }
  function _spoof() {
    const ip = _ip();
    return { 'X-Forwarded-For': ip, 'X-Originating-IP': ip };
  }
  function _apiKey() {
    return _KEY ? { 'X-Api-Key': _KEY } : {};
  }
  async function _json(r) {
    try { return await r.json(); } catch (e) { return {}; }
  }

  let _ep = null;
  async function _endpoints() {
    if (_ep) return _ep;
    const r = await fetch(_SRV + '/endpoints');
    if (!r.ok) throw new Error('السيرفر لا يستجيب (' + r.status + ')');
    _ep = await r.json();
    return _ep;
  }

  async function login(email, password) {
    const ep = await _endpoints();
    const sdr = await fetch(_SRV + '/sign-device', {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, _apiKey()),
      body: JSON.stringify({ email: email })
    });
    const sd = await _json(sdr);
    if (!sdr.ok) throw new Error(sd.error || ('توقيع الجهاز فشل (' + sdr.status + ')'));

    let r = await fetch(ep.challengeInitUrl, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json', accept: 'application/json' }, _spoof()),
      body: JSON.stringify({
        username: email, password: password, deviceId: sd.deviceId,
        clientId: sd.clientId, signedDeviceId: sd.signedDeviceId
      })
    });
    if (r.status === 401) throw new Error('بيانات الدخول غير صحيحة');
    if (r.status === 403) throw new Error('الحساب مرتبط بجهاز آخر');
    let data = await _json(r);

    if (!data.access_token && data.challenge) {
      const scr = await fetch(_SRV + '/sign-challenge', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, _apiKey()),
        body: JSON.stringify({ email: email, challenge: data.challenge })
      });
      const sc = await _json(scr);
      if (!scr.ok) throw new Error(sc.error || ('توقيع التحدي فشل (' + scr.status + ')'));
      r = await fetch(ep.challengeCompleteUrl, {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json', accept: 'application/json' }, _spoof()),
        body: JSON.stringify({
          sessionCode: data.sessionCode, signature: sc.signature,
          platform: 'android', clientId: sd.clientId
        })
      });
      data = await _json(r);
    }
    if (!data.access_token) throw new Error('فشل تسجيل الدخول بالجهاز');
    return data;
  }

  async function refresh(refresh_token) {
    const ep = await _endpoints();
    const r = await fetch(ep.tokenUrl, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/x-www-form-urlencoded' }, _spoof()),
      body: new URLSearchParams({
        grant_type: 'refresh_token', client_id: ep.clientId, refresh_token: refresh_token
      })
    });
    return { ok: r.ok, status: r.status, data: await _json(r) };
  }

  g.Almaviva = { login: login, refresh: refresh };
})(typeof self !== 'undefined' ? self : this);
