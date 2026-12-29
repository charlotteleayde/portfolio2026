// Glyptotur pop-up: section bar, tabs and scroll animations
(() => {
    const modal = document.getElementById('modal-glyptotek');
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
  
    // Fade groups in the first time they are scrolled into view
    const groups = modal.querySelectorAll('.os-head, .gl-tiles, .gl-cards, .gl-quotes');
    groups.forEach(el => el.classList.add('gl-anim', 'waiting'));
  
    const opened = new MutationObserver(() => {
      if (!modal.classList.contains('open')) return;
      opened.disconnect();
      setTimeout(() => {
        const seen = new IntersectionObserver(entries => {
          entries.filter(e => e.isIntersecting).forEach(e => {
            seen.unobserve(e.target);
            e.target.classList.remove('waiting');
          });
        }, { root: sheet, threshold: 0.15 });
        groups.forEach(el => seen.observe(el));
        // phones slide in (animation lives in oenske.css)
        const band = modal.querySelector('.os-band');
        new IntersectionObserver((entries, o) => {
          if (entries.some(e => e.isIntersecting)) { band.classList.add('in'); o.disconnect(); }
        }, { root: sheet, threshold: 0.25 }).observe(band);
      }, 450);
    });
    opened.observe(modal, { attributes: true, attributeFilter: ['class'] });
  })();