// ===== Config Supabase =====
const SUPABASE_URL = 'https://qednghicjqpwrmniffaj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_wob6gbkRVJwjD47ulvV76g_iDRAtTSi';

const _0xREQ = 'mahmoud';
const _0x1a = document.getElementById('email'),
  _0x1b = document.getElementById('password'),
  _0x1p = document.getElementById('appPass'),
  _0x1c = document.getElementById('loginBtn'),
  _0x1d = document.getElementById('unlockBtn'),
  _0x1e = document.getElementById('status'),
  _0x1f = document.getElementById('timerBox');
let _0x2a = 0, _0x2b = null;

function _0x3a(_m, _t = 'info') {
  _0x1e.textContent = _m;
  _0x1e.className = 'status ' + _t;
  _0x1e.style.display = 'block';
}
function _0x3b(_b) {
  const _s = _b.replace(/-/g, '+').replace(/_/g, '/');
  const _p = _s + '='.repeat((4 - (_s.length % 4)) % 4);
  return Uint8Array.from(atob(_p), _c => _c.charCodeAt(0));
}
function _0x3c() {
  if (!_0x2a) return;
  const _r = Math.max(0, Math.floor((_0x2a - Date.now()) / 1000));
  if (_r <= 0) { _0x1f.textContent = '⚠️ جاري تجديد الجلسة تلقائياً...'; return; }
  const _m = String(Math.floor(_r / 60)).padStart(2, '0'),
    _s = String(_r % 60).padStart(2, '0');
  _0x1f.textContent = '🟢 الجلسة نشطة (' + _m + ':' + _s + ') — تتجدد كل 5 د';
}
function _0xSaveFields() {
  chrome.storage.local.set({
    client_email: _0x1a.value.trim(),
    client_password: _0x1b.value.trim(),
    app_pass: _0x1p.value
  });
}
[_0x1a, _0x1b, _0x1p].forEach(_el => _el.addEventListener('input', _0xSaveFields));

chrome.storage.local.get(['client_email', 'client_password', 'app_pass', 'expires_at', 'step2_done'], (_d) => {
  if (_d.client_email) _0x1a.value = _d.client_email;
  if (_d.client_password) _0x1b.value = _d.client_password;
  if (_d.app_pass) _0x1p.value = _d.app_pass;
  if (_d.step2_done) { _0x1d.disabled = true; _0x1d.textContent = '✅ تم التخطي بالفعل'; }
  if (_d.expires_at && _d.expires_at > Date.now()) {
    _0x2a = _d.expires_at; _0x3c(); _0x2b = setInterval(_0x3c, 1000);
  }
});

chrome.storage.onChanged.addListener((_ch, _ar) => {
  if (_ar === 'local' && _ch.expires_at && _ch.expires_at.newValue) { _0x2a = _ch.expires_at.newValue; _0x3c(); }
  if (_ar === 'local' && _ch.step2_done) {
    if (_ch.step2_done.newValue === false) {
      _0x1d.disabled = false;
      _0x1d.textContent = '🔓 تخطي الصفحة الأولى (فتح الخطوة 2)';
    } else if (_ch.step2_done.newValue === true) {
      _0x1d.disabled = true;
      _0x1d.textContent = '✅ تم التخطي بالفعل';
    }
  }
});

async function _0x4a(_tk, _em) {
  // Supabase لا يرجّع id_token منفصل: نستخدم access_token كـ id_token
  const _idt = _tk.id_token || _tk.access_token;
  const _nw = Date.now(), _ex = _nw + (_tk.expires_in || 900) * 1000;
  await chrome.storage.local.set({
    access_token: _tk.access_token,
    refresh_token: _tk.refresh_token || '',
    id_token: _idt,
    expires_at: _ex,
    client_email: _em
  });
  const _cl = (() => {
    try { return JSON.parse(new TextDecoder().decode(_0x3b(_idt.split('.')[1]))); }
    catch (_e) { return {}; }
  })();
  const _dp = {
    access_token: _tk.access_token,
    refresh_token: _tk.refresh_token || '',
    id_token: _idt,
    token_type: 'Bearer',
    expires_at: String(_ex),
    access_token_stored_at: String(_nw),
    id_token_stored_at: String(_nw),
    id_token_expires_at: String(_ex),
    session_state: _cl.session_id || _cl.sid || '',
    nonce: '',
    PKCE_verifier: '',
    granted_scopes: '["openid","profile","email"]',
    id_token_claims_obj: JSON.stringify(_cl),
    scope: 'openid email profile'
  };
  const _tb = await chrome.tabs.query({ url: 'https://egy.almaviva-visa.it/*' });
  if (!_tb.length) throw new Error('افتح موقع egy.almaviva-visa.it في تبويب الأول');
  await chrome.scripting.executeScript({
    target: { tabId: _tb[0].id },
    func: (_d) => {
      sessionStorage.clear();
      Object.keys(_d).forEach(_k => sessionStorage.setItem(_k, _d[_k]));
      sessionStorage.setItem('__hide_checks', '1');
      location.reload();
    },
    args: [_dp]
  });
  _0x2a = _ex; _0x3c();
  if (_0x2b) clearInterval(_0x2b);
  _0x2b = setInterval(_0x3c, 1000);
  try { chrome.runtime.sendMessage({ type: 'armRefresh' }); } catch (_e) {}
  return _cl;
}

_0x1c.addEventListener('click', async () => {
  const _em = _0x1a.value.trim(), _pw = _0x1b.value.trim(), _ap = _0x1p.value;
  if (_ap !== _0xREQ) { _0x3a('❌ باسورد الإضافة غير صحيح', 'error'); return; }
  if (!_em || !_pw) { _0x3a('❌ أدخل البريد الإلكتروني وكلمة المرور', 'error'); return; }
  _0xSaveFields();
  _0x1c.disabled = true;
  _0x3a('⏳ جاري تسجيل الدخول...', 'info');
  try {
    // تسجيل الدخول مباشرة على Supabase Auth (password grant)
    const _rs = await fetch(SUPABASE_URL + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': 'Bearer ' + SUPABASE_ANON_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email: _em, password: _pw })
    });
    const _dt = await _rs.json();
    if (!_rs.ok || !_dt.access_token) {
      throw new Error(_dt.error_description || _dt.msg || _dt.error || ('فشل الدخول (' + _rs.status + ')'));
    }
    await _0x4a(_dt, _em);
    chrome.storage.local.set({ step2_done: false });
    _0x1d.disabled = false;
    _0x1d.textContent = '🔓 تخطي الصفحة الأولى (فتح الخطوة 2)';
    _0x3a('✅ تم تسجيل الدخول بنجاح — ' + _em, 'success');
  } catch (_er) {
    _0x3a('❌ ' + (_er.message || 'تعذر الاتصال بـ Supabase'), 'error');
  } finally {
    _0x1c.disabled = false;
  }
});

_0x1d.addEventListener('click', async () => {
  if (_0x1p.value !== _0xREQ) { _0x3a('❌ باسورد الإضافة غير صحيح', 'error'); return; }
  _0xSaveFields();
  const _tb = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!_tb.length) return;
  try {
    const _r = await chrome.scripting.executeScript({
      target: { tabId: _tb[0].id },
      world: 'MAIN',
      func: () => {
        const _sh = document.querySelectorAll('mat-step-header');
        if (!_sh || _sh.length < 2) return 'no';
        const _s2 = _sh[1];
        _s2.removeAttribute('aria-disabled');
        _s2.setAttribute('aria-selected', 'true');
        _s2.click();
        try { sessionStorage.setItem('__step2_skipped', '1'); } catch (_x) {}
        const _sc = document.querySelector('#cdk-step-content-0-1');
        if (_sc) { _sc.style.display = 'block'; _sc.style.visibility = 'visible'; }
        document.querySelectorAll('input, select, button').forEach(_el => {
          _el.disabled = false;
          _el.removeAttribute('aria-disabled');
        });
        return 'ok';
      }
    });
    if (_r && _r[0] && _r[0].result === 'ok') {
      _0x1d.disabled = true;
      _0x1d.textContent = '✅ تم التخطي بالفعل';
      chrome.storage.local.set({ step2_done: true });
      _0x3a('🔓 تم تخطي الصفحة الأولى وفتح الخطوة 2 بنجاح!', 'success');
    } else _0x3a('⚠️ افتح صفحة الحجز اللي فيها الخطوات الأول', 'error');
  } catch (_e) {
    _0x3a('❌ ' + _e.message, 'error');
  }
});
