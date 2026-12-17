(function () {
  'use strict';

  var DEFAULT_URL = 'https://google.com';

  /* Приводим значение clickTAG к безопасной абсолютной http(s)-ссылке */
  function normalizeUrl(value) {
    if (typeof value !== 'string') return null;
    var raw = value.trim();
    if (!raw) return null;
    if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw.replace(/^\/+/, '');
    try {
      var url = new URL(raw);
      if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
    } catch (err) { /* невалидная ссылка — используем запасную */ }
    return null;
  }

  /* Стандарт рекламных сетей: ?clickTAG=https%3A%2F%2Fexample.com
     Дополнительно поддерживаем window.clickTAG и регистронезависимый параметр. */
  function getClickUrl() {
    var params = new URLSearchParams(window.location.search);
    var value = null;
    params.forEach(function (val, key) {
      if (value === null && key.toLowerCase() === 'clicktag') value = val;
    });
    if (value === null && typeof window.clickTAG === 'string') value = window.clickTAG;
    return normalizeUrl(value) || DEFAULT_URL;
  }

  var clickUrl = getClickUrl();
  ['click-area', 'cta'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.href = clickUrl;
  });

  /* ---------- Смена слайдов ---------- */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.dot'));
  var current = 0;
  var timer = null;

  function show(index) {
    current = index;
    slides.forEach(function (slide, i) {
      var active = i === index;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    dots.forEach(function (dot, i) {
      dot.classList.toggle('is-active', i === index);
    });
  }

  function start() {
    if (timer === null && slides.length > 1) {
      timer = window.setInterval(function () {
        show((current + 1) % slides.length);
      }, 3000);
    }
  }

  function stop() {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  /* Не крутим анимацию в скрытой вкладке */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else start();
  });

  show(0);
  start();
})();
