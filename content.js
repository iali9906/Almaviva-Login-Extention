// يخفي زرار "افحص الأماكن المتاحة" بعد اللوجين من الإضافة
// + يراقب رجوع العميل لخطوة 1 / الصفحة الرئيسية عشان يفتح زرار التخطي تاني
(function () {
  function hideCheckBtn() {
    try {
      if (sessionStorage.getItem('__hide_checks') !== '1') return;
      document.querySelectorAll('button, a, [role="button"], mat-button, .mat-mdc-raised-button').forEach(function (el) {
        var t = (el.textContent || '').trim();
        if (t.indexOf('افحص') !== -1 || t.indexOf('الأماكن') !== -1 || /check.*(place|avail)/i.test(t)) {
          el.style.display = 'none';
          el.disabled = true;
          el.setAttribute('aria-disabled', 'true');
        }
      });
    } catch (e) {}
  }

  function watchStepBack() {
    try {
      if (sessionStorage.getItem('__step2_skipped') !== '1') return;
      var headers = document.querySelectorAll('mat-step-header');
      var back = false;
      if (headers.length >= 2) {
        var s1 = headers[0].getAttribute('aria-selected');
        var s2 = headers[1].getAttribute('aria-selected');
        // رجع لخطوة 1 (الخطوة 2 مش المحددة)
        if (s1 === 'true' && s2 !== 'true') back = true;
      } else {
        // مفيش خطوات ظاهرة خالص = الصفحة الرئيسية أو صفحة تانية
        back = true;
      }
      if (back) {
        sessionStorage.removeItem('__step2_skipped');
        chrome.storage.local.set({ step2_done: false });
      }
    } catch (e) {}
  }

  function tick() { hideCheckBtn(); watchStepBack(); }
  tick();
  try {
    new MutationObserver(tick).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
  setInterval(tick, 2000);
})();
