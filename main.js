/* ============================================================
   SOUNDCITY — Main JavaScript
   Sleek Minimal Waveform Canvas, City Explorer, Carousel & Pledges
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---- AOS (Animate on Scroll) ---- */
  if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 600, once: true, offset: 50, easing: 'ease-out-cubic' });
  }

  /* ---- NAVBAR scroll behaviour ---- */
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.querySelector('.nav-links');
  const allNavLinks = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 30);
  });

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  allNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navLinks) navLinks.classList.remove('open');
    });
  });

  /* ---- AUDIO CONTROLS ---- */
  const audioToggleBtn = document.getElementById('audioToggleBtn');

  function updateAudioUI(isEnabled) {
    if (audioToggleBtn) {
      audioToggleBtn.classList.toggle('sound-on', isEnabled);
      audioToggleBtn.setAttribute('aria-pressed', isEnabled ? 'true' : 'false');
    }
  }

  if (window.SoundCityAudio) {
    updateAudioUI(window.SoundCityAudio.isEnabled);
  }

  window.addEventListener('soundcity:audio-state', (e) => {
    updateAudioUI(e.detail.isEnabled);
  });

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', () => {
      if (window.SoundCityAudio) {
        window.SoundCityAudio.toggle();
      }
    });
  }

  /* Active link on scroll */
  const sections = document.querySelectorAll('section[id]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        allNavLinks.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.35 });
  sections.forEach(s => observer.observe(s));

  /* ============================================================
     SLEEK & SIMPLE FLOWING AUDIO WAVE CANVAS
     A clean, minimal, smooth flowing wave visualizer with cursor resonance
     ============================================================ */
  function initSleekWaveform() {
    const canvas = document.getElementById('cityCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = (canvas.width = canvas.parentElement.offsetWidth);
    let H = (canvas.height = canvas.parentElement.offsetHeight);

    let mouseX = W * 0.5;
    let mouseInfluence = 0;
    const heroEl = document.getElementById('hero');

    if (heroEl) {
      heroEl.addEventListener('mousemove', (e) => {
        const rect = heroEl.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseInfluence = 1.0;
      });
      heroEl.addEventListener('mouseleave', () => {
        mouseInfluence = 0;
      });
    }

    window.addEventListener('resize', () => {
      W = canvas.width = canvas.parentElement.offsetWidth;
      H = canvas.height = canvas.parentElement.offsetHeight;
    });

    let t = 0;
    const waves = [
      { color: 'rgba(16, 185, 129, 0.08)', speed: 0.006, freq: 0.003, amp: 32, yShift: 0.54 },
      { color: 'rgba(148, 163, 184, 0.04)', speed: 0.008, freq: 0.0022, amp: 46, yShift: 0.56 }
    ];

    function render() {
      ctx.clearRect(0, 0, W, H);

      // Smooth decay of mouse influence
      if (mouseInfluence > 0.01) {
        mouseInfluence *= 0.985;
      } else {
        mouseInfluence = 0;
      }

      waves.forEach(w => {
        ctx.beginPath();
        const base = H * w.yShift;
        ctx.moveTo(0, base);

        for (let x = 0; x <= W; x += 4) {
          const dist = Math.abs(x - mouseX);
          const ripple = mouseInfluence > 0
            ? Math.exp(-dist * 0.005) * 16 * mouseInfluence * Math.sin(t * 0.08)
            : 0;

          const y = base +
            Math.sin(x * w.freq + t * w.speed) * w.amp +
            Math.sin(x * w.freq * 2.1 + t * w.speed * 1.5) * (w.amp * 0.3) +
            ripple;
          ctx.lineTo(x, y);
        }

        ctx.lineTo(W, H);
        ctx.lineTo(0, H);
        ctx.closePath();
        ctx.fillStyle = w.color;
        ctx.fill();
      });

      // Subtle, clean wave crest line with mouse resonance
      ctx.beginPath();
      const crestY = H * 0.53;
      ctx.moveTo(0, crestY);
      for (let x = 0; x <= W; x += 4) {
        const dist = Math.abs(x - mouseX);
        const ripple = mouseInfluence > 0
          ? Math.exp(-dist * 0.004) * 22 * mouseInfluence * Math.sin(t * 0.09)
          : 0;

        const y = crestY +
          Math.sin(x * 0.003 + t * 0.006) * 32 +
          Math.sin(x * 0.006 + t * 0.01) * 12 +
          ripple;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = mouseInfluence > 0.1
        ? `rgba(16, 185, 129, ${0.22 + mouseInfluence * 0.25})`
        : 'rgba(16, 185, 129, 0.22)';
      ctx.lineWidth = 1.5 + mouseInfluence * 0.8;
      ctx.stroke();

      t += 1;
      requestAnimationFrame(render);
    }

    render();
  }

  initSleekWaveform();

  /* ---- COUNTER ANIMATION ---- */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1500;
    const start = performance.now();
    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.counter, [data-target]').forEach(animateCounter);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('.stats-grid, .hero-stats').forEach(el => counterObserver.observe(el));

  /* ---- CITY EXPLORER (Original educational copy restored) ---- */
  const cityDatabase = {
    london: {
      name: 'London', country: 'England 🏴󠁧󠁢󠁥󠁮󠁧󠁿', overall: 5.1,
      metrics: {
        housing: { label: '🏠 Housing Affordability', value: 2, color: '#ef4444' },
        air:     { label: '💨 Air Quality',           value: 5, color: '#f59e0b' },
        green:   { label: '🌳 Green Space',            value: 5, color: '#f59e0b' },
        transport:{ label: '🚌 Public Transport',      value: 9, color: '#10b981' },
        culture: { label: '🎵 Cultural Affordability', value: 2, color: '#ef4444' },
      },
      insight: 'London has world-class transport but catastrophic housing affordability. Artists face the worst cost-of-living crisis in the UK — average rent is £1,750/month in a city where the average music artist earns under £23,000/year.',
      avgRent: '£1,750/mo', artistIncome: '~£1,100/mo', shortfall: '£650+'
    },
    manchester: {
      name: 'Manchester', country: 'England', overall: 6.4,
      metrics: {
        housing: { label: '🏠 Housing Affordability', value: 5, color: '#f59e0b' },
        air:     { label: '💨 Air Quality',           value: 6, color: '#f59e0b' },
        green:   { label: '🌳 Green Space',            value: 7, color: '#10b981' },
        transport:{ label: '🚌 Public Transport',      value: 7, color: '#10b981' },
        culture: { label: '🎵 Cultural Affordability', value: 6, color: '#f59e0b' },
      },
      insight: 'Manchester has a thriving music scene and more affordable rents — but gentrification is pushing prices up fast. The Northern Quarter\'s creative community is under threat from rising costs.',
      avgRent: '£900/mo', artistIncome: '~£900/mo', shortfall: 'Near break-even'
    },
    birmingham: {
      name: 'Birmingham', country: 'England', overall: 6.2,
      metrics: {
        housing: { label: '🏠 Housing Affordability', value: 6, color: '#f59e0b' },
        air:     { label: '💨 Air Quality',           value: 5, color: '#f59e0b' },
        green:   { label: '🌳 Green Space',            value: 7, color: '#10b981' },
        transport:{ label: '🚌 Public Transport',      value: 6, color: '#f59e0b' },
        culture: { label: '🎵 Cultural Affordability', value: 7, color: '#10b981' },
      },
      insight: 'Birmingham has a growing music scene and relatively affordable rents. The Jewellery Quarter and Digbeth areas are becoming creative hubs — but development pressure is rising.',
      avgRent: '£850/mo', artistIncome: '~£900/mo', shortfall: 'Slight surplus possible'
    },
    bristol: {
      name: 'Bristol', country: 'England', overall: 6.0,
      metrics: {
        housing: { label: '🏠 Housing Affordability', value: 4, color: '#f59e0b' },
        air:     { label: '💨 Air Quality',           value: 7, color: '#10b981' },
        green:   { label: '🌳 Green Space',            value: 8, color: '#10b981' },
        transport:{ label: '🚌 Public Transport',      value: 6, color: '#f59e0b' },
        culture: { label: '🎵 Cultural Affordability', value: 5, color: '#f59e0b' },
      },
      insight: 'Bristol punches above its weight for music culture (birthplace of trip-hop & grime fusion), but rising rents — driven by remote workers relocating — are pricing out the creatives who made it special.',
      avgRent: '£1,000/mo', artistIncome: '~£850/mo', shortfall: '£150+'
    },
    leeds: {
      name: 'Leeds', country: 'England', overall: 6.6,
      metrics: {
        housing: { label: '🏠 Housing Affordability', value: 6, color: '#f59e0b' },
        air:     { label: '💨 Air Quality',           value: 6, color: '#f59e0b' },
        green:   { label: '🌳 Green Space',            value: 7, color: '#10b981' },
        transport:{ label: '🚌 Public Transport',      value: 7, color: '#10b981' },
        culture: { label: '🎵 Cultural Affordability', value: 7, color: '#10b981' },
      },
      insight: 'Leeds is one of the best cities for emerging artists right now — lower rents, a booming independent music scene, and strong university communities driving audiences to shows.',
      avgRent: '£820/mo', artistIncome: '~£900/mo', shortfall: 'Slight surplus possible'
    },
    glasgow: {
      name: 'Glasgow', country: 'Scotland 🏴󠁧󠁢󠁳󠁣󠁴󠁿', overall: 7.1,
      metrics: {
        housing: { label: '🏠 Housing Affordability', value: 8, color: '#10b981' },
        air:     { label: '💨 Air Quality',           value: 7, color: '#10b981' },
        green:   { label: '🌳 Green Space',            value: 8, color: '#10b981' },
        transport:{ label: '🚌 Public Transport',      value: 7, color: '#10b981' },
        culture: { label: '🎵 Cultural Affordability', value: 8, color: '#10b981' },
      },
      insight: 'Glasgow consistently ranks as one of the best cities for artists in the UK. Lower cost of living, an incredibly supportive local music scene, and Scotland\'s arts funding system give artists a fighting chance.',
      avgRent: '£760/mo', artistIncome: '~£900/mo', shortfall: 'Sustainable surplus'
    },
    copenhagen: {
      name: 'Copenhagen', country: 'Denmark 🇩🇰 (Model City)', overall: 8.9,
      metrics: {
        housing: { label: '🏠 Housing Affordability', value: 7, color: '#10b981' },
        air:     { label: '💨 Air Quality',           value: 9, color: '#10b981' },
        green:   { label: '🌳 Green Space',            value: 9, color: '#10b981' },
        transport:{ label: '🚌 Public Transport',      value: 10, color: '#10b981' },
        culture: { label: '🎵 Cultural Affordability', value: 9, color: '#10b981' },
      },
      insight: 'Copenhagen is a global leader in sustainable urban living. 62% of residents cycle to work, there\'s extensive social housing, government arts funding protects creative communities, and the city actively plans for cultural spaces.',
      avgRent: 'Subsidised', artistIncome: 'Arts grants available', shortfall: 'Protected by policy'
    },
    vienna: {
      name: 'Vienna', country: 'Austria 🇦🇹 (Model City)', overall: 9.3,
      metrics: {
        housing: { label: '🏠 Housing Affordability', value: 9, color: '#10b981' },
        air:     { label: '💨 Air Quality',           value: 9, color: '#10b981' },
        green:   { label: '🌳 Green Space',            value: 9, color: '#10b981' },
        transport:{ label: '🚌 Public Transport',      value: 10, color: '#10b981' },
        culture: { label: '🎵 Cultural Affordability', value: 9, color: '#10b981' },
      },
      insight: 'Vienna is frequently ranked the world\'s most liveable city. 60% of residents live in social housing kept at affordable rates. Culture is treated as a public good — the city funds music, theatre, and art as essential services.',
      avgRent: 'Heavily subsidised', artistIncome: 'State-supported', shortfall: 'Model for UK cities'
    }
  };

  function renderCityPanel(cityKey) {
    const city = cityDatabase[cityKey];
    if (!city) return;
    const scoreColor = city.overall >= 8 ? '#10b981' : city.overall >= 6 ? '#f59e0b' : '#ef4444';
    const panel = document.getElementById('cityPanel');
    if (!panel) return;

    panel.innerHTML = `
      <div class="city-panel-header">
        <div>
          <h2 class="city-name">${city.name}</h2>
          <p class="city-country">${city.country}</p>
        </div>
        <div class="overall-score">
          <div class="score-ring" style="border: 2px solid ${scoreColor}; color: ${scoreColor}">
            ${city.overall}
          </div>
          <span class="score-label">/ 10 overall</span>
        </div>
      </div>
      <div class="city-metrics">
        ${Object.values(city.metrics).map(m => `
          <div class="metric-row">
            <div class="metric-header">
              <span class="metric-name">${m.label}</span>
              <span class="metric-value" style="color:${m.color}">${m.value}/10</span>
            </div>
            <div class="metric-bar">
              <div class="metric-fill" style="width:0%;background:${m.color}" data-width="${m.value * 10}"></div>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="city-insight">💡 ${city.insight}</div>
      <div style="margin-top:20px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px">
        ${[
          ['🏠 Avg Rent', city.avgRent],
          ['🎵 Artist Income', city.artistIncome],
          ['📊 Gap', city.shortfall]
        ].map(([k, v]) => `
          <div style="background:var(--bg-elevated);border-radius:8px;padding:12px;text-align:center">
            <div style="font-size:0.72rem;color:var(--text-secondary);margin-bottom:4px">${k}</div>
            <div style="font-weight:700;font-size:0.9rem">${v}</div>
          </div>
        `).join('')}
      </div>
    `;

    setTimeout(() => {
      panel.querySelectorAll('.metric-fill').forEach(bar => {
        bar.style.width = bar.getAttribute('data-width') + '%';
      });
    }, 40);
  }

  renderCityPanel('london');

  document.querySelectorAll('.city-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cityKey = btn.getAttribute('data-city');
      const city = cityDatabase[cityKey];
      if (window.SoundCityAudio && city) {
        window.SoundCityAudio.playCityTone(city.overall);
      } else if (window.SoundCityAudio) {
        window.SoundCityAudio.playClick();
      }
      document.querySelectorAll('.city-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderCityPanel(cityKey);
    });
  });

  /* ---- LEAFLET MAP ---- */
  function initMap() {
    if (!document.getElementById('map') || typeof L === 'undefined') return;
    const map = L.map('map', { zoomControl: true, scrollWheelZoom: false }).setView([53.5, -2.5], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(map);

    const cityMarkers = [
      { coords: [51.5074, -0.1278], name: 'London', score: 5.1, color: '#ef4444', popup: '🏙️ <strong>London</strong><br>Sustainability: 5.1/10<br>Avg artist rent: £1,750/mo<br>Housing: Crisis level' },
      { coords: [53.4808, -2.2426], name: 'Manchester', score: 6.4, color: '#f59e0b', popup: '🎸 <strong>Manchester</strong><br>Sustainability: 6.4/10<br>Avg artist rent: £900/mo<br>Housing: Moderate' },
      { coords: [52.4862, -1.8904], name: 'Birmingham', score: 6.2, color: '#f59e0b', popup: '🏘️ <strong>Birmingham</strong><br>Sustainability: 6.2/10<br>Avg artist rent: £850/mo<br>Housing: Moderate' },
      { coords: [51.4545, -2.5879], name: 'Bristol', score: 6.0, color: '#f59e0b', popup: '🌉 <strong>Bristol</strong><br>Sustainability: 6.0/10<br>Avg artist rent: £1,000/mo<br>Housing: Difficult' },
      { coords: [53.8008, -1.5491], name: 'Leeds', score: 6.6, color: '#f59e0b', popup: '🎵 <strong>Leeds</strong><br>Sustainability: 6.6/10<br>Avg artist rent: £820/mo<br>Housing: Manageable' },
      { coords: [55.8642, -4.2518], name: 'Glasgow', score: 7.1, color: '#10b981', popup: '🏴󠁧󠁢󠁳󠁣󠁴󠁿 <strong>Glasgow</strong><br>Sustainability: 7.1/10<br>Avg artist rent: £760/mo<br>Housing: Best in UK' },
      { coords: [55.6761, 12.5683], name: 'Copenhagen', score: 8.9, color: '#10b981', popup: '🇩🇰 <strong>Copenhagen</strong><br>Sustainability: 8.9/10<br>Housing: Subsidised<br>🌟 Global Model City' },
      { coords: [48.2082, 16.3738], name: 'Vienna', score: 9.3, color: '#10b981', popup: '🇦🇹 <strong>Vienna</strong><br>Sustainability: 9.3/10<br>Housing: Social housing 60%<br>🌟 World\'s Most Liveable' },
    ];

    cityMarkers.forEach(c => {
      const icon = L.divIcon({
        html: `<div style="
          width:32px;height:32px;border-radius:50%;
          background:${c.color};border:2px solid #fff;
          display:flex;align-items:center;justify-content:center;
          font-weight:700;font-size:0.75rem;color:#000;
          box-shadow:0 2px 10px rgba(0,0,0,0.5)
        ">${c.score}</div>`,
        className: '', iconSize: [32, 32], iconAnchor: [16, 16]
      });
      const marker = L.marker(c.coords, { icon }).addTo(map).bindPopup(c.popup);
      marker.on('click', () => {
        if (window.SoundCityAudio) {
          window.SoundCityAudio.playCityTone(c.score);
        }
      });
    });
  }
  initMap();

  /* ---- STORIES CAROUSEL ---- */
  const track = document.getElementById('carouselTrack');
  const dotsContainer = document.getElementById('carouselDots');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  if (track) {
    const cards = track.querySelectorAll('.artist-card');
    let current = 0;
    let perView = window.innerWidth < 768 ? 1 : window.innerWidth < 1024 ? 2 : 3;

    function getMaxIndex() { return Math.max(0, cards.length - perView); }

    function buildDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = '';
      for (let i = 0; i <= getMaxIndex(); i++) {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === current ? ' active' : '');
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
      }
    }

    function updateDots() {
      if (!dotsContainer) return;
      dotsContainer.querySelectorAll('.carousel-dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }

    function goTo(idx) {
      current = Math.max(0, Math.min(idx, getMaxIndex()));
      const cardWidth = cards[0].offsetWidth + 20;
      track.style.transform = `translateX(-${current * cardWidth}px)`;
      updateDots();
    }

    buildDots();
    if (prevBtn) prevBtn.addEventListener('click', () => {
      if (window.SoundCityAudio) window.SoundCityAudio.playClick();
      goTo(current - 1);
    });
    if (nextBtn) nextBtn.addEventListener('click', () => {
      if (window.SoundCityAudio) window.SoundCityAudio.playClick();
      goTo(current + 1);
    });

    window.addEventListener('resize', () => {
      perView = window.innerWidth < 768 ? 1 : window.innerWidth < 1024 ? 2 : 3;
      buildDots();
      goTo(Math.min(current, getMaxIndex()));
    });
  }

  /* ---- INTERACTIVE POLICY SIMULATOR (Artist Crisis Section) ---- */
  const artistStoriesData = {
    zara: {
      crisis: {
        avatar: 'ZM',
        avatarBg: 'linear-gradient(135deg,#667eea,#764ba2)',
        quote: '"I work 4 days a week in a coffee shop just to afford my studio sessions. By the time I\'ve paid rent and travel, there\'s nothing left for my music. I had to cancel three recording sessions last month."',
        breakdown: [
          { label: 'Monthly Music Income', val: '£420', cls: 'green' },
          { label: 'Rent (Zone 2 shared)', val: '-£1,400', cls: 'red' },
          { label: 'Transport (Oyster monthly)', val: '-£165', cls: 'red' },
          { label: 'Studio hire (4 sessions)', val: '-£240', cls: 'red' },
          { label: 'Music Income Shortfall', val: '-£1,385', cls: 'red', total: true }
        ]
      },
      sustainable: {
        avatar: '✨',
        avatarBg: 'linear-gradient(135deg,#10b981,#059669)',
        quote: '"With council rent caps and London\'s emerging creative fund covering rehearsal costs, I was able to drop 2 shifts at the café. My debut EP drops next month and I can actually breathe."',
        breakdown: [
          { label: 'Monthly Music Income', val: '£420', cls: 'green' },
          { label: 'SDG 11 Creative Housing Subsidised', val: '-£550', cls: 'green' },
          { label: 'Discounted Oyster (Artist Pass)', val: '-£80', cls: 'green' },
          { label: 'Civic Studio Scheme (Free/Low cost)', val: '£0 (Grant)', cls: 'green' },
          { label: 'Surplus Reinvested in Music', val: '+£190', cls: 'green', total: true }
        ]
      }
    },
    marcus: {
      crisis: {
        avatar: 'MW',
        avatarBg: 'linear-gradient(135deg,#f093fb,#f5576c)',
        quote: '"Our rehearsal space closed last year — gentrification. Now we pay £15 an hour for a room we used to get for £5. How do you grow as a band when you can\'t even afford to practice together?"',
        breakdown: [
          { label: 'Monthly Gig Income', val: '£380', cls: 'green' },
          { label: 'Rehearsal Costs (12 hrs)', val: '-£180', cls: 'red' },
          { label: 'Shared Room Rent', val: '-£700', cls: 'red' },
          { label: 'Food & Bills', val: '-£380', cls: 'red' },
          { label: 'Monthly Deficit', val: '-£880', cls: 'red', total: true }
        ]
      },
      sustainable: {
        avatar: '🎸',
        avatarBg: 'linear-gradient(135deg,#10b981,#047857)',
        quote: '"Manchester\'s cultural district initiative saved our rehearsal hub from commercial redevelopment. We pay £4/hr for civic rehearsal space and grassroots gig stipends guarantee £100/member."',
        breakdown: [
          { label: 'Protected Grassroots Gig Income', val: '£650', cls: 'green' },
          { label: 'Community Rehearsal Room (12 hrs)', val: '-£48', cls: 'green' },
          { label: 'Capped Co-op Creative Rent', val: '-£450', cls: 'green' },
          { label: 'Food & Bills', val: '-£320', cls: 'red' },
          { label: 'Net Monthly Creative Margin', val: '+£132', cls: 'green', total: true }
        ]
      }
    },
    priya: {
      crisis: {
        avatar: 'PO',
        avatarBg: 'linear-gradient(135deg,#4facfe,#00f2fe)',
        quote: '"I had 2 million streams last year. That made me £6,000. My rent alone was £9,600. The maths just doesn\'t work — no matter how hard I grind. The platforms take everything."',
        breakdown: [
          { label: 'Annual Streaming (2M plays)', val: '£6,000', cls: 'green' },
          { label: 'Annual Rent (Birmingham)', val: '-£9,600', cls: 'red' },
          { label: 'Equipment & software', val: '-£1,200', cls: 'red' },
          { label: 'Annual Streaming Shortfall', val: '-£4,800', cls: 'red', total: true }
        ]
      },
      sustainable: {
        avatar: '🎧',
        avatarBg: 'linear-gradient(135deg,#10b981,#059669)',
        quote: '"With local radio playlist quotas and municipal arts residencies matching our digital work, we have guaranteed baseline income. I\'m producing for two youth choirs in Digbeth now."',
        breakdown: [
          { label: 'Streaming + Fair Local Quota', val: '£9,800', cls: 'green' },
          { label: 'City Creative Residency Grant', val: '£6,000', cls: 'green' },
          { label: 'Affordable Artist Housing', val: '-£6,000', cls: 'green' },
          { label: 'Equipment & Software Grant', val: '£0 (Funded)', cls: 'green' },
          { label: 'Annual Sustainable Surplus', val: '+£3,800', cls: 'green', total: true }
        ]
      }
    },
    jay: {
      crisis: {
        avatar: 'JS',
        avatarBg: 'linear-gradient(135deg,#43e97b,#38f9d7)',
        quote: '"I left college to focus on music. Now I\'m looking at moving back to my mum\'s because I can\'t afford Bristol anymore. The city priced out the culture that makes it special — and I\'m next."',
        breakdown: [
          { label: 'Gigs + Merch monthly', val: '£350', cls: 'green' },
          { label: 'Shared Room Rent', val: '-£700', cls: 'red' },
          { label: 'Food, Bills & Transport', val: '-£450', cls: 'red' },
          { label: 'Monthly Deficit', val: '-£800', cls: 'red', total: true }
        ]
      },
      sustainable: {
        avatar: '🌱',
        avatarBg: 'linear-gradient(135deg,#10b981,#047857)',
        quote: '"Bristol introduced an artist live-work initiative in St Pauls. Rent is pegged to 25% of our earnings. I have studio space in the building and mentor three teenagers each week."',
        breakdown: [
          { label: 'Gigs + Merch + Mentorship Stipend', val: '£850', cls: 'green' },
          { label: 'Pegged Live-Work Rent (25%)', val: '-£212', cls: 'green' },
          { label: 'Food, Bills & Transport (Youth Pass)', val: '-£340', cls: 'red' },
          { label: 'Surplus Kept in Local Economy', val: '+£298', cls: 'green', total: true }
        ]
      }
    }
  };

  function updateArtistPolicyMode(mode) {
    document.querySelectorAll('.artist-card[data-artist]').forEach(card => {
      const artistKey = card.getAttribute('data-artist');
      const data = artistStoriesData[artistKey]?.[mode];
      if (!data) return;

      const avatarEl = card.querySelector('.artist-avatar');
      const quoteEl = card.querySelector('.artist-quote');
      const breakdownEl = card.querySelector('.artist-breakdown');

      if (avatarEl) {
        avatarEl.textContent = data.avatar;
        avatarEl.style.background = data.avatarBg;
      }
      if (quoteEl) {
        quoteEl.textContent = data.quote;
      }
      if (breakdownEl) {
        breakdownEl.innerHTML = data.breakdown.map(item => `
          <div class="income-row ${item.total ? 'total' : ''}">
            <span>${item.label}</span>
            <span class="income-amount ${item.cls}">${item.val}</span>
          </div>
        `).join('');
      }

      card.classList.toggle('card-sustainable', mode === 'sustainable');
    });
  }

  const policyButtons = document.querySelectorAll('.policy-btn');
  policyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-mode');
      policyButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (window.SoundCityAudio) {
        if (mode === 'sustainable') {
          window.SoundCityAudio.playSuccess();
        } else {
          window.SoundCityAudio.playWarning();
        }
      }

      updateArtistPolicyMode(mode);
    });
  });

  /* ---- WEEK CHART (Chart.js) ---- */
  const weekCanvas = document.getElementById('weekChart');
  if (weekCanvas && typeof Chart !== 'undefined') {
    new Chart(weekCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Day Job (40hrs)', 'Music Work (25hrs)', 'Commute (10hrs)', 'Sleep (49hrs)', 'Life & Rest (44hrs)'],
        datasets: [{
          data: [40, 25, 10, 49, 44],
          backgroundColor: ['#f59e0b', '#10b981', '#64748b', '#334155', '#1e293b'],
          borderColor: '#181c28',
          borderWidth: 2,
          hoverOffset: 4
        }]
      },
      options: {
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => ` ${ctx.label}: ${ctx.raw} hours/week`
            },
            backgroundColor: '#202638',
            titleColor: '#f8fafc',
            bodyColor: '#94a3b8',
            borderColor: '#262d40',
            borderWidth: 1
          }
        }
      }
    });
  }

  /* ---- DIRECT IMPACT SIMULATOR (Merch Section) ---- */
  const impactSlider = document.getElementById('impactSlider');
  const impactSpendVal = document.getElementById('impactSpendVal');
  const impactDirectVal = document.getElementById('impactDirectVal');
  const impactStreamsVal = document.getElementById('impactStreamsVal');
  const impactTangibleVal = document.getElementById('impactTangibleVal');
  const impactTangibleSub = document.getElementById('impactTangibleSub');

  function updateImpact(val) {
    const directCut = val * 0.8; // ~80% average through Bandcamp or artist direct store
    const streamsNeeded = Math.round(directCut / 0.003); // ~£0.003 per stream average

    let tangible = '';
    let tangibleSub = '';
    if (val <= 10) {
      tangible = '1 set of acoustic strings or drumsticks';
      tangibleSub = 'Essential consumable gig gear funded immediately';
    } else if (val <= 25) {
      tangible = '2 hours of band rehearsal space';
      tangibleSub = 'Keeps an independent group rehearsing together for their next show';
    } else if (val <= 45) {
      tangible = '1 week of regional public transport';
      tangibleSub = 'Gets the musician to 4 local gigs and rehearsals without a car';
    } else if (val <= 75) {
      tangible = '1 day of professional studio mixing';
      tangibleSub = 'Brings a grassroots demo up to broadcast & radio master quality';
    } else {
      tangible = 'Full vinyl master + release artwork commission';
      tangibleSub = 'Directly funds physical manufacturing for an independent release';
    }

    if (impactSpendVal) impactSpendVal.textContent = '£' + val;
    if (impactDirectVal) impactDirectVal.textContent = '£' + directCut.toFixed(2);
    if (impactStreamsVal) impactStreamsVal.textContent = streamsNeeded.toLocaleString();
    if (impactTangibleVal) impactTangibleVal.textContent = tangible;
    if (impactTangibleSub) impactTangibleSub.textContent = tangibleSub;
  }

  if (impactSlider) {
    impactSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      updateImpact(val);
      if (window.SoundCityAudio) {
        window.SoundCityAudio.playImpactTone(val);
      }
    });
    updateImpact(20);
  }

  /* ---- REVENUE BARS ANIMATION ---- */
  const revenueObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.revenue-bar-fill').forEach(bar => {
          bar.style.width = bar.getAttribute('data-width') + '%';
        });
        revenueObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  const revenueSection = document.querySelector('.revenue-comparison');
  if (revenueSection) revenueObserver.observe(revenueSection);

  /* ---- COPY BUTTONS ---- */
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const templateId = btn.getAttribute('data-template');
      const text = document.getElementById(templateId)?.textContent?.trim();
      if (text) {
        navigator.clipboard.writeText(text).then(() => {
          const orig = btn.textContent;
          btn.textContent = '✅ Copied!';
          setTimeout(() => { btn.textContent = orig; }, 2000);
        });
      }
    });
  });

  /* ---- PLEDGE WALL ---- */
  const pledgeInput = document.getElementById('pledgeInput');
  const pledgeName = document.getElementById('pledgeName');
  const submitPledge = document.getElementById('submitPledge');
  const pledgeWall = document.getElementById('pledgeWall');
  const pledgeCount = document.getElementById('pledgeCount');
  const charCount = document.getElementById('charCount');

  let count = 0;

  function addPledgeNote(text, name) {
    if (!pledgeWall) return;
    const note = document.createElement('div');
    note.className = 'pledge-note';
    note.innerHTML = `
      <p style="line-height:1.5">${text}</p>
      ${name ? `<span class="pledge-note-name">— ${name}</span>` : ''}
    `;
    pledgeWall.prepend(note);
    count++;
    if (pledgeCount) pledgeCount.textContent = count + ' pledge' + (count === 1 ? '' : 's');
  }

  const defaultPledges = [
    { text: "I will share a small artist's music on my socials this week 🎵", name: "Emma K." },
    { text: "Going to my local venue gig this Saturday — no excuses!", name: "Jamal R." },
    { text: "Just bought a tee from my fave indie artist on Bandcamp 🛍️", name: "Sophie M." },
    { text: "Adding underground artists to my playlist every Friday 🎧", name: "Tyler V." },
    { text: "Shared 3 artists on my TikTok this week. Do it. It matters.", name: "Priya H." }
  ];
  defaultPledges.forEach(p => addPledgeNote(p.text, p.name));

  if (pledgeInput) {
    pledgeInput.addEventListener('input', () => {
      if (charCount) charCount.textContent = pledgeInput.value.length;
    });
  }

  /* ---- CELEBRATORY PLEDGE BLOOM ---- */
  function triggerPledgeBloom(x, y) {
    const symbols = ['🎵', '🌱', '✨', '🎶', '💚', '🏛️'];
    for (let i = 0; i < 14; i++) {
      const p = document.createElement('div');
      p.className = 'pledge-bloom-particle';
      p.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;

      const tx = (Math.random() - 0.5) * 180;
      const ty = -(Math.random() * 100 + 40);
      const rot = (Math.random() - 0.5) * 80;
      p.style.setProperty('--tx', `${tx}px`);
      p.style.setProperty('--ty', `${ty}px`);
      p.style.setProperty('--rot', `${rot}deg`);

      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1100);
    }
  }

  if (submitPledge) {
    submitPledge.addEventListener('click', (e) => {
      const text = pledgeInput?.value?.trim();
      if (!text) {
        if (window.SoundCityAudio) window.SoundCityAudio.playWarning();
        return;
      }
      const name = pledgeName?.value?.trim() || 'Anonymous';
      addPledgeNote(text, name);

      const rect = submitPledge.getBoundingClientRect();
      triggerPledgeBloom(rect.left + rect.width / 2, rect.top + window.scrollY);

      if (window.SoundCityAudio) window.SoundCityAudio.playPledgeChime();
      pledgeInput.value = '';
      if (charCount) charCount.textContent = '0';
      if (pledgeName) pledgeName.value = '';
    });
  }

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (window.SoundCityAudio) window.SoundCityAudio.playClick();
      if (pledgeInput) {
        pledgeInput.value = btn.getAttribute('data-pledge');
        if (charCount) charCount.textContent = pledgeInput.value.length;
      }
      document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

});
