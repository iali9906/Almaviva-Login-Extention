// ===== Config Supabase =====
const SUPABASE_URL = 'https://qednghicjqpwrmniffaj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_wob6gbkRVJwjD47ulvV76g_iDRAtTSi';

const _0xAL = 'clientTokenRefresh', _0xPM = 5;

async function _0xA1() {
  const _a = await chrome.alarms.get(_0xAL);
  if (!_a) chrome.alarms.create(_0xAL, { periodInMinutes: _0xPM });
}
async function _0xA2() { await chrome.alarms.clear(_0xAL); }
async function _0xA3() {
  const _d = await chrome.storage.local.get(['refresh_token']);
  if (_d.refresh_token) _0xA1();
}
chrome.runtime.onInstalled.addListener(_0xA3);
chrome.runtime.onStartup.addListener(_0xA3);

// يرجّع true لو الـ refresh_token المخزّن اتغيّر عن اللي بدأنا بيه الطلب
async function _0xStale(_used) {
  const _c = await chrome.storage.local.get(['refresh_token']);
  return _c.refresh_token !== _used;
}

// تجديد التوكن عبر Supabase مباشرة (refresh_token grant)
async function _0xA4() {
  const _d = await chrome.storage.local.get(['refresh_token']);
  if (!_d.refresh_token) { await _0xA2(); return; }
  try {
    const _r = await fetch(SUPABASE_URL + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': 'Bearer ' + SUPABASE_ANON_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ refresh_token: _d.refresh_token })
    });
    if (_r.status === 400 || _r.status === 401 || _r.status === 403 || _r.status === 410) {
      // لو العميل عمل لوجين جديد أثناء الطلب ده، منمسحش الجلسة الجديدة
      if (await _0xStale(_d.refresh_token)) return;
      await chrome.storage.local.remove(['access_token', 'refresh_token', 'id_token', 'expires_at']);
      await _0xA2();
      return;
    }
    const _tk = await _r.json();
    if (!_r.ok || !_tk.access_token) return;
    // جلسة أحدث اتكتبت أثناء الطلب: منستبدلهاش بتوكن قديم
    if (await _0xStale(_d.refresh_token)) return;
    const _id = _tk.id_token || _tk.access_token;
    const _nw = Date.now(), _ex = _nw + (_tk.expires_in || 900) * 1000;
    await chrome.storage.local.set({
      access_token: _tk.access_token,
      refresh_token: _tk.refresh_token || _d.refresh_token,
      id_token: _id,
      expires_at: _ex
    });
    const _tb = await chrome.tabs.query({ url: 'https://egy.almaviva-visa.it/*' });
    for (const _t of _tb) {
      chrome.scripting.executeScript({
        target: { tabId: _t.id },
        func: (_at, _rt, _idt, _ex2, _nw2) => {
          sessionStorage.setItem('access_token', _at);
          if (_rt) sessionStorage.setItem('refresh_token', _rt);
          if (_idt) sessionStorage.setItem('id_token', _idt);
          sessionStorage.setItem('expires_at', String(_ex2));
          sessionStorage.setItem('access_token_stored_at', String(_nw2));
          sessionStorage.setItem('id_token_stored_at', String(_nw2));
          sessionStorage.setItem('id_token_expires_at', String(_ex2));
        },
        args: [_tk.access_token, _tk.refresh_token || _d.refresh_token, _id, _ex, _nw]
      }).catch(() => {});
    }
  } catch (_e) {}
}

chrome.alarms.onAlarm.addListener((_a) => { if (_a.name === _0xAL) _0xA4(); });
chrome.runtime.onMessage.addListener((_m, _s, _sr) => {
  if (_m && _m.type === 'armRefresh') { _0xA1().then(() => _sr({ ok: true })); return true; }
  if (_m && _m.type === 'disarmRefresh') { _0xA2().then(() => _sr({ ok: true })); return true; }
});
