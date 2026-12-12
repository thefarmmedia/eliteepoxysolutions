/* Manual project showcase. Keep the current photo visible until the next one loads. */
(() => {
  const controls = document.querySelector('.hero-switcher');
  const photo = document.querySelector('.hero-bg img');
  const caption = controls.querySelector('span');
  const slides = [
    [photo.src, photo.alt, 'Flake detail'],
    ['/assets/hero-gray-garage.webp', 'Gray coated garage floor reflecting the light from two windows', 'Gray garage floor'],
    ['/assets/hero-workshop.webp', 'Coated floor in a workshop with a vaulted ceiling', 'Workshop floor']
  ];
  let current = 0;
  let requested = 0;

  async function changePhoto(step) {
    requested = (requested + step + slides.length) % slides.length;
    const index = requested;
    const [src, alt, title] = slides[index];
    const next = new Image();
    next.src = src;
    try {
      await next.decode();
    } catch {
      if (index === requested) {
        requested = current;
        caption.textContent = 'Photo unavailable';
      }
      return;
    }
    if (index !== requested) return;
    current = index;
    photo.src = src;
    photo.alt = alt;
    caption.textContent = '0' + (index + 1) + ' / 0' + slides.length + '\u00a0\u00a0 ' + title;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      photo.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
    }
  }
  const [prev, next] = controls.querySelectorAll('button');
  prev.addEventListener('click', () => changePhoto(-1));
  next.addEventListener('click', () => changePhoto(1));
  controls.hidden = false;
})();
