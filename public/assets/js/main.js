(() => {
  // Mobilmeny
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  if (toggle && nav) {
    nav.id = 'mobilmeny';
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      }
    });
  }

  // Skugga på header vid scroll
  const header = document.querySelector('[data-header]');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Tona in element vid scroll
  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      }),
      { rootMargin: '0px 0px -60px 0px' }
    );
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add('is-visible'));
  }

  // Kontaktformulär
  // Sätt data-endpoint på <form> (t.ex. en Formspree-/egen API-URL) för att skicka via fetch.
  // Utan endpoint öppnas besökarens e-postprogram med ifyllt meddelande.
  const form = document.querySelector('[data-contact-form]');
  if (form) {
    // Forhåndsutfyll automat/avtale fra URL, f.eks. /kontakt/?automat=kaffeautomat
    const params = new URLSearchParams(location.search);
    for (const key of ['automat', 'avtale']) {
      const el = form.querySelector('#' + key);
      if (el && params.get(key)) el.value = params.get(key);
    }
    const status = form.querySelector('.form-status');
    const setStatus = (msg, ok) => {
      status.textContent = msg;
      status.className = 'form-status ' + (ok ? 'ok' : 'err');
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const data = new FormData(form);
      if (data.get('nettsted')) return; // honeypot
      const endpoint = form.dataset.endpoint;
      const btn = form.querySelector('button[type="submit"]');
      if (endpoint) {
        btn.disabled = true;
        try {
          const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error();
          form.reset();
          setStatus('Takk! Vi har mottatt forespørselen din og kommer tilbake til deg så snart vi kan.', true);
        } catch {
          setStatus('Noe gikk galt. Prøv igjen eller send oss en e-post direkte.', false);
        } finally {
          btn.disabled = false;
        }
      } else {
        const to = form.dataset.mailto;
        const lines = [];
        for (const [k, v] of data.entries()) if (k !== 'nettsted' && v) lines.push(`${k}: ${v}`);
        const subject = encodeURIComponent('Tilbudsforespørsel via payli.no');
        window.location.href = `mailto:${to}?subject=${subject}&body=${encodeURIComponent(lines.join('\n'))}`;
        setStatus('E-postprogrammet ditt åpnes med meldingen utfylt – send den, så kommer vi tilbake til deg.', true);
      }
    });
  }
})();
