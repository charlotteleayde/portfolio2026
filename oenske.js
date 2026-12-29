// Ønskeskyen pop-up: section bar, tabs and scroll animations
(() => {
    const modal = document.getElementById('modal-oenske');
    const sheet = modal && modal.querySelector('.project-modal__sheet');
    const nav = modal && modal.querySelector('.os-nav');
    if (!nav) return;
  
    const links = [...nav.querySelectorAll('a')];
    const targets = links.map(a => modal.querySelector(a.hash));
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const topOf = el => el.getBoundingClientRect().top - sheet.getBoundingClientRect().top;
    let current = 0;
  
    // Highlight the section you are reading
    sheet.addEventListener('scroll', () => {
      let now = 0;
      targets.forEach((t, i) => { if (topOf(t) < sheet.clientHeight * 0.4) now = i; });
      if (now === current) return;
      current = now;
      links.forEach((a, i) => a.setAttribute('aria-current', String(i === now)));
      nav.scrollTo({ left: links[now].offsetLeft - 24, behavior: 'smooth' });   // keeps it visible on mobile
    }, { passive: true });
  
    links.forEach((a, i) => a.addEventListener('click', event => {
      event.preventDefault();
      sheet.scrollTo({ top: sheet.scrollTop + topOf(targets[i]) - nav.offsetHeight + 1, behavior: calm ? 'auto' : 'smooth' });
    }));
  
    // Tabs above the phone screens
    const buttons = modal.querySelectorAll('.os-tabs button');
    const panels = modal.querySelectorAll('.os-panel');
    buttons.forEach((button, i) => button.addEventListener('click', () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      panels.forEach((panel, n) => panel.hidden = n !== i);
    }));
  
    if (calm) return;
  
    function countUp(el) {
      const end = Number(el.dataset.count);
      let start;
      requestAnimationFrame(function step(time) {
        start = start || time;
        const p = Math.min((time - start) / 1100, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      });
    }
  
    // Run when something comes into view, once
    function whenSeen(selector, threshold, run) {
      const observer = new IntersectionObserver(entries => {
        entries.filter(e => e.isIntersecting).forEach(e => {
          observer.unobserve(e.target);
          run(e.target);
        });
      }, { root: sheet, threshold });
      modal.querySelectorAll(selector).forEach(el => observer.observe(el));
    }
  
    const reveals = modal.querySelectorAll('.os-head, .os-numbers, .os-card, .os-sketch, .os-parts');
    const charts = modal.querySelectorAll('.os-chart');
    reveals.forEach(el => el.classList.add('os-reveal', 'waiting'));
    charts.forEach(el => el.classList.add('waiting'));
  
    // Start watching the first time the pop-up is opened
    const opened = new MutationObserver(() => {
      if (!modal.classList.contains('open')) return;
      opened.disconnect();
      setTimeout(() => {
        whenSeen('.os-reveal', 0.1, el => el.classList.remove('waiting'));
        whenSeen('.os-chart', 0.5, el => el.classList.add('in'));
        whenSeen('.os-band', 0.25, el => el.classList.add('in'));
        whenSeen('.os-numbers', 0.6, el => el.querySelectorAll('[data-count]').forEach(countUp));
      }, 450);
    });
    opened.observe(modal, { attributes: true, attributeFilter: ['class'] });
  })();