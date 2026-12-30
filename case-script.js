// Scroll transitions and side menu for the case timeline
document.querySelectorAll('.project-modal').forEach(modal => {
  const sheet = modal.querySelector('.project-modal__sheet');
  const links = modal.querySelectorAll('.case-panel nav a');

  const reveal = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach(e => {
      e.target.classList.remove('waiting');
      reveal.unobserve(e.target);
    });
  }, { root: sheet, rootMargin: '0px 0px -10% 0px' });

  modal.querySelectorAll('.case-reveal').forEach(el => {
    el.classList.add('waiting');
    reveal.observe(el);
  });

  // Highlight the step you are reading in the side menu
  const steps = [...modal.querySelectorAll('.case-steps > li[id]')];

  function highlight() {
    if (!steps.length) return;
    const box = sheet.getBoundingClientRect();
    const readingLine = box.top + box.height * 0.45;
    let current = steps[0];
    steps.forEach(step => {
      if (step.getBoundingClientRect().top < readingLine) current = step;
    });
    links.forEach(a => a.setAttribute('aria-current', String(a.hash === '#' + current.id)));
  }

  sheet.addEventListener('scroll', highlight, { passive: true });
  highlight();

  links.forEach(a => a.addEventListener('click', event => {
    event.preventDefault();
    const target = modal.querySelector(a.hash);
    const top = target.getBoundingClientRect().top - sheet.getBoundingClientRect().top + sheet.scrollTop - 40;
    sheet.scrollTo({ top, behavior: 'smooth' });
  }));
});

// Tabs with their own text and images
document.querySelectorAll('.switcher').forEach(box => {
  const buttons = box.querySelectorAll('button');
  const panels = box.querySelectorAll('.switcher-panel');

  buttons.forEach((button, i) => button.addEventListener('click', () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    panels.forEach((panel, n) => panel.hidden = n !== i);
  }));

  // Wait with the first animation until it is on screen
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    box.classList.add('seen');
    observer.disconnect();
  }, { root: box.closest('.project-modal__sheet'), threshold: 0.2 }).observe(box);
});


// Story animation for Ønskeskyen
const story = document.querySelector('#modal-oenske .project-modal__sheet');

if (story && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const steps = story.querySelectorAll('.case-steps > li[id]');

  const fill = () => {
    const box = story.getBoundingClientRect();
    steps.forEach(step => {
      const r = step.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (box.top + box.height * .55 - r.top) / r.height));
      step.style.setProperty('--fill', p * 100 + '%');
      step.classList.toggle('reached', p > 0);
    });
  };
  story.addEventListener('scroll', fill, { passive: true });
  fill();

  const rise = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.animate(
        [{ opacity: 0, translate: '0 28px' }, { opacity: 1, translate: '0 0' }],
        { duration: 700, delay: i * 120, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }
      );
      rise.unobserve(e.target);
    });
  }, { root: story });

  story.querySelectorAll('.case-steps > li[id] > :not(.insights, .feature-cards), .insight-item, .feature-card')
    .forEach(el => rise.observe(el));
}

// The ball hops along the timeline and flattens into the last line
(() => {
  const timeline = document.querySelector(".greet-timeline");
  if (!timeline || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const items = [...timeline.querySelectorAll("li")];
  const ball = timeline.querySelector(".greet-ball");

  const DROP = 600, HOP = 520, LAND = 700;   // milliseconds
  const HEIGHT = 35, FALL = 50;              // pixels: hop height, first drop
  timeline.classList.add("armed");

  function run() {
    const size = ball.offsetWidth, last = items.length - 1;
    // Mobile lists the newest first, so there the ball starts at the top and works down
    const down = matchMedia("(max-width: 800px)").matches;
    const path = down ? [...items].reverse() : items;
    const moves = [{ from: 0, to: 0, time: DROP, drop: FALL }];
    for (let i = 0; i < last; i++) moves.push({ from: i, to: i + 1, time: HOP, height: HEIGHT });
    moves.push({ from: last, to: last, time: LAND, landing: true });

    const spot = li => ({ x: li.offsetLeft, y: li.offsetTop - size });
    const end = path[last];
    const start = performance.now();

    function frame(now) {
      let t = now - start, i = 0;
      while (i < moves.length && t >= moves[i].time) t -= moves[i++].time;
      for (let k = 0; k < i; k++) path[moves[k].to].classList.add("hit");
      // the bold line marks the newest step: on mobile it shows as the ball leaves it
      if (down && i > 1) items[last].classList.add("landed");

      if (i === moves.length) {              // done: the real line takes over
        items[last].classList.add("landed");
        if (down) ball.style.transition = "opacity .5s";   // melts into the bottom line
        ball.style.opacity = 0;
        return;
      }

      const move = moves[i], p = t / move.time;
      const a = spot(path[move.from]), b = spot(path[move.to]);
      let x = a.x + (b.x - a.x) * p;
      let y = a.y + (b.y - a.y) * p;
      let w = size, h = size, sx = 1, sy = 1;

      if (move.landing) {                    // stretch out into the line
        const e = p * p * (3 - 2 * p);
        w = size + (end.offsetWidth - size) * e;
        h = size + (2 - size) * e;
        y = end.offsetTop - h + 2 * e;
        ball.style.borderRadius = `${(1 - e) * size}px`;
      } else {
        y -= move.drop ? move.drop * (1 - p * p) : move.height * 4 * p * (1 - p);
        if (i > 0 && t < 130) {              // small squash on each bounce
          const s = Math.sin(Math.PI * t / 130) * .28;
          sx += s; sy -= s;
        }
      }

      ball.style.opacity = Math.min((now - start) / 120, 1);
      ball.style.width = `${w}px`;
      ball.style.height = `${h}px`;
      ball.style.transformOrigin = "50% 100%";
      ball.style.transform = `translate(${x}px, ${y}px) scale(${sx}, ${sy})`;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    seen.disconnect();
    run();
  }, { threshold: 0.4 });
  seen.observe(timeline);
})();

// Direct links to a case, e.g. cases.html#horisont
document.addEventListener("DOMContentLoaded", () => {
  function openFromLink() {
    const modal = document.getElementById("modal-" + location.hash.slice(1));
    if (!modal || modal.classList.contains("open")) return;
    document.querySelectorAll(".project-modal.open").forEach(m => m.classList.remove("open"));
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  // Keep the address bar in step, so the link can be copied while a case is open
  document.querySelectorAll(".project-modal").forEach(modal => {
    const hash = "#" + modal.id.replace("modal-", "");
    let wasOpen = false;
    new MutationObserver(() => {
      const isOpen = modal.classList.contains("open");
      if (isOpen === wasOpen) return;
      wasOpen = isOpen;
      if (isOpen) history.replaceState(null, "", hash);
      else if (location.hash === hash) history.replaceState(null, "", location.pathname + location.search);
    }).observe(modal, { attributes: true, attributeFilter: ["class"] });
  });

  window.addEventListener("hashchange", openFromLink);
  openFromLink();
});
