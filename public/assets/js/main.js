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
  const en = (document.documentElement.lang || '').startsWith('en');
  const T = en
    ? { ok: 'Thank you! We have received your request and will get back to you as soon as we can.', err: 'Something went wrong. Please try again or email us directly.', subject: 'Quote request via payli.no', mail: 'Your email program is opening with the message filled in – send it and we will get back to you.' }
    : { ok: 'Takk! Vi har mottatt forespørselen din og kommer tilbake til deg så snart vi kan.', err: 'Noe gikk galt. Prøv igjen eller send oss en e-post direkte.', subject: 'Tilbudsforespørsel via payli.no', mail: 'E-postprogrammet ditt åpnes med meldingen utfylt – send den, så kommer vi tilbake til deg.' };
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
          setStatus(T.ok, true);
        } catch {
          setStatus(T.err, false);
        } finally {
          btn.disabled = false;
        }
      } else {
        const to = form.dataset.mailto;
        const lines = [];
        for (const [k, v] of data.entries()) if (k !== 'nettsted' && v) lines.push(`${k}: ${v}`);
        const subject = encodeURIComponent(T.subject);
        window.location.href = `mailto:${to}?subject=${subject}&body=${encodeURIComponent(lines.join('\n'))}`;
        setStatus(T.mail, true);
      }
    });
  }

  // Kalkulatorer (regneeksempler, ingen priser fra Payli)
  const lang = document.documentElement.lang || 'nb';
  const money = new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'nb-NO', { style: 'currency', currency: 'NOK', maximumFractionDigits: 0 });
  document.querySelectorAll('[data-calc]').forEach((calc) => {
    const type = calc.getAttribute('data-calc');
    const val = (n) => { const el = calc.querySelector('[name="' + n + '"]'); return el ? (parseFloat(String(el.value).replace(',', '.')) || 0) : 0; };
    const set = (k, v) => { const el = calc.querySelector('[data-out="' + k + '"]'); if (el) el.textContent = money.format(Math.max(0, Math.round(v))); };
    const run = () => {
      const revenue = val('people') * (val('share') / 100) * val('basket') * val('days');
      if (type === 'fridge') {
        set('revenue', revenue);
        set('profit', revenue * val('margin') / 100);
        set('yearRevenue', revenue * 12);
        set('savedYear', val('waste') * (val('saved') / 100) * 52);
      } else {
        const model = (calc.querySelector('[name="model"]') || {}).value || 'kjop';
        const share = model === 'partner' ? val('commission') : val('margin');
        set('revenue', revenue);
        set('profit', revenue * share / 100);
        set('yearProfit', revenue * share / 100 * 12);
        calc.querySelectorAll('[data-show]').forEach((el) => { el.hidden = el.getAttribute('data-show') !== (model === 'partner' ? 'partner' : 'own'); });
      }
    };
    calc.addEventListener('input', run);
    calc.addEventListener('change', run);
    run();
  });
})();
