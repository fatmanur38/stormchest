/** Five stops that move sideways as the page scrolls. On small screens they are a strip to swipe. */
export function story(root) {
  const track = root.querySelector('.track');
  const coin = root.querySelector('.floor img');
  const wide = matchMedia('(min-width: 60rem) and (min-height: 38rem) and (prefers-reduced-motion: no-preference)');
  let far = 0;
  const move = () => {
    if (!far) return;
    const t = Math.min(1, Math.max(0, -root.getBoundingClientRect().top / far));
    const x = innerWidth * (0.05 + 0.8 * t);
    track.style.transform = `translateX(${-t * far}px)`;
    coin.style.transform = `translateX(${x}px) rotate(${((x + t * far) / (coin.clientWidth * Math.PI)) * 360}deg)`;
  };
  const measure = () => {
    root.classList.toggle('moves', wide.matches);
    far = wide.matches ? Math.max(0, track.scrollWidth - innerWidth) : 0;
    root.style.height = far ? `calc(100svh + ${far}px)` : '';
    if (!far) track.style.transform = '';
    move();
  };
  addEventListener('scroll', move, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  measure();
}
