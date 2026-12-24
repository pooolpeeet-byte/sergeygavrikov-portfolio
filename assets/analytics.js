(() => {
  if (location.origin !== 'https://sergeygavrikov.pro' || window.top !== window || window.sgAnalyticsLoaded) return;
  window.sgAnalyticsLoaded = true;

  function load(src) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
  }

  const googleId = 'G-4NTPR3KGK9';
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', googleId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  load('https://www.googletagmanager.com/gtag/js?id=' + googleId);

  const metrikaId = 115584036;
  window.ym = function () { (window.ym.a = window.ym.a || []).push(arguments); };
  window.ym.l = Date.now();
  window.ym(metrikaId, 'init', {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: false
  });
  load('https://mc.yandex.ru/metrika/tag.js?id=' + metrikaId);
})();
