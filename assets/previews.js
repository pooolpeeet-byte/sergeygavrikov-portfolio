const trailers = {
  'sila-kultury': 'sila-kultury-teaser.mp4',
  'digital-confession': 'dc-teaser.mp4',
  'moya-smena': 'moya-smena-teaser.mp4',
  'starye-filmy': 'starye-filmy-teaser.mp4'
};

for (const figure of document.querySelectorAll('section figure')) {
  const slug = figure.parentElement.getAttribute('href').replace('.html', '');
  const prefix = document.documentElement.lang === 'en' ? '../' : '';
  let session;

  function stop() {
    session?.abort();
    figure.querySelectorAll('.preview').forEach(media => media.onPreviewEnd?.());
    session = null;
  }

  function show(media, signal) {
    if (signal.aborted) return;
    media.className = 'preview';
    media.setAttribute('aria-hidden', 'true');
    figure.append(media);
    const fade = media.animate([{opacity: 0}, {opacity: 1}], {duration: 500});
    function hide() {
      media.onPreviewEnd = null;
      const opacity = getComputedStyle(media).opacity;
      fade.cancel();
      media.animate([{opacity}, {opacity: 0}], 260).onfinish = () => media.remove();
    }
    const previous = media.previousElementSibling;
    fade.onfinish = () => {
      if (previous?.classList.contains('preview')) previous.remove();
    };
    media.onPreviewEnd = hide;
  }

  async function slide(signal, index = 1) {
    if (signal.aborted) return;
    const frame = new Image();
    frame.src = prefix + 'assets/stills/' + slug + '-' + index + '.webp';
    try {
      await frame.decode();
      show(frame, signal);
    } catch { /* Keep the last frame visible while the next loads. */ }
    if (!signal.aborted) setTimeout(() => slide(signal, index % 6 + 1), 2400);
  }

  figure.addEventListener('pointerenter', async event => {
    if (event.pointerType === 'touch') return;
    stop();
    session = new AbortController();
    const {signal} = session;
    if (!trailers[slug]) return slide(signal);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.loop = true;
    video.src = prefix + 'assets/' + trailers[slug];
    signal.addEventListener('abort', () => video.pause(), {once:true});
    try {
      await video.play();
      show(video, signal);
    } catch { slide(signal); }
  });
  figure.addEventListener('pointerleave', stop);
  figure.addEventListener('pointercancel', stop);
  window.addEventListener('pagehide', stop);
}
