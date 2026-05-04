import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';
import { updateScroll, setTheme } from './scene.js';

gsap.registerPlugin(ScrollTrigger);

// ── DATA ──
const SKILLS = [
  { icon: '🐍', name: 'Python', level: 92 },
  { icon: '☕', name: 'Java', level: 78 },
  { icon: '⚡', name: 'JavaScript', level: 85 },
  { icon: '🗄️', name: 'SQL', level: 80 },
  { icon: '🧠', name: 'LangChain', level: 90 },
  { icon: '🔗', name: 'LangGraph', level: 88 },
  { icon: '🤖', name: 'CrewAI', level: 85 },
  { icon: '📊', name: 'Power BI', level: 85 },
  { icon: '🌐', name: 'Flask', level: 90 },
  { icon: '🎨', name: 'HTML/CSS', level: 88 },
  { icon: '📈', name: 'Pandas', level: 88 },
  { icon: '🔧', name: 'Git', level: 87 },
];

const PROJECTS = [
  { num: '01', title: 'JARVIS — AI Virtual Assistant', desc: 'AI-based voice assistant using Python, NLP, and automation. Integrated speech recognition, web search, messaging, music playback, and system monitoring.', tags: ['Python', 'NLP', 'Google APIs', 'Automation'], link: 'https://github.com/AshwinSharma-git/jarvis-personal-ai-virtual-assistance' },
  { num: '02', title: 'ISRO-NRSC Kiosk Portal', desc: '9-module Flask web app serving 1,000+ users. Features offline AI chatbot (Ollama), automated visitor registration, and CI/CD pipeline.', tags: ['Flask', 'Ollama LLM', 'CI/CD', 'Google Sheets'], link: 'https://github.com/AshwinSharma-git/kiosk-project' },
  { num: '03', title: 'Smart Home Eye Blink Control', desc: 'Assistive smart home system using eye blink detection for hands-free control with Arduino UNO.', tags: ['Arduino', 'IoT', 'C++', 'IR Sensors'], link: 'https://github.com/AshwinSharma-git/smart-home-eye-blink-control' },
  { num: '04', title: 'Dr. Strange Cursor Control', desc: 'Control your entire laptop with finger gestures — computer vision powered cursor control.', tags: ['Python', 'OpenCV', 'MediaPipe'], link: 'https://github.com/AshwinSharma-git/Dr.strange-cursor-complete-laptop-on-your-finger-tips-' },
  { num: '05', title: 'Live Crypto Data Analyzer', desc: 'Real-time fetching and analysis of top 50 cryptocurrency data with live market insights.', tags: ['Python', 'APIs', 'Analytics'], link: 'https://github.com/AshwinSharma-git/Fetching-and-Analyzing-Top-50-Live-Cryptocurrency-Data' },
  { num: '06', title: 'Student Performance Predictor', desc: 'Flask app predicting student performance using machine learning and data analysis.', tags: ['Flask', 'ML', 'Scikit-learn'], link: 'https://github.com/AshwinSharma-git/-Student-Performance-Predictor-analyser' },
];

const TIMELINE = [
  { date: 'May 2025 — Jun 2025', title: 'Project Intern — ISRO-NRSC, Hyderabad', items: ['Onboarded nine-module Flask portal, serving 1,000+ pilot users', 'Deployed Ollama LLM chatbot under ISRO data policies, <1s response', 'Automated Google Sheets, CI/CD reducing releases from 30min to <5min'] },
  { date: '2022 — 2026', title: 'B.Tech ECE — Avanthi Institute of Engineering', items: ['Electronics & Communication Engineering', 'IoT architecture and security research', 'Sensor networks, embedded systems, cloud integration'] },
  { date: 'Jun 2025', title: 'ISRO-NRSC Certifications', items: ['Internship Completion Certificate', 'Internship Closing Certificate'] },
];

const CONTACTS = [
  { icon: '📧', label: 'Email', value: 'sharmaashwin880@gmail.com', href: 'mailto:sharmaashwin880@gmail.com' },
  { icon: '📱', label: 'Phone', value: '+91 9306432399', href: 'tel:+919306432399' },
  { icon: '💻', label: 'GitHub', value: 'AshwinSharma-git', href: 'https://github.com/AshwinSharma-git' },
  { icon: '🔗', label: 'LinkedIn', value: 'ashwinsharma2', href: 'https://linkedin.com/in/ashwinsharma2' },
];

// ── RENDER DOM ──
function renderAll() {
  document.getElementById('skills-cards').innerHTML = SKILLS.map(s => `
    <div class="skill-card">
      <div class="skill-icon">${s.icon}</div>
      <h4>${s.name}</h4>
      <div class="skill-bar"><div class="skill-fill" data-level="${s.level}"></div></div>
      <div class="skill-pct">${s.level}%</div>
    </div>`).join('');

  document.getElementById('projects-list').innerHTML = PROJECTS.map(p => `
    <div class="proj-row">
      <div class="proj-num">${p.num}</div>
      <div class="proj-body">
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <div class="proj-tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>
        <a href="${p.link}" target="_blank" class="proj-link">View on GitHub →</a>
      </div>
    </div>`).join('');

  document.getElementById('timeline').innerHTML = TIMELINE.map(t => `
    <div class="tl-item">
      <div class="tl-dot"></div>
      <div class="tl-date">${t.date}</div>
      <h3>${t.title}</h3>
      <ul>${t.items.map(i => `<li>${i}</li>`).join('')}</ul>
    </div>`).join('');

  document.getElementById('contact-cards').innerHTML = CONTACTS.map(c => `
    <a href="${c.href}" target="_blank" class="contact-card">
      <span class="c-icon">${c.icon}</span>
      <div><div class="c-label">${c.label}</div><div class="c-val">${c.value}</div></div>
    </a>`).join('');
}

// ── LENIS SMOOTH SCROLL ──
const lenis = new Lenis({ duration: 1.4, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smooth: true });
function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
requestAnimationFrame(raf);
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(time => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// ── CURSOR ──
const dot = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
let cx = 0, cy = 0, mx = 0, my = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
(function cursorLoop() {
  cx += (mx - cx) * 0.12;
  cy += (my - cy) * 0.12;
  dot.style.transform = `translate(${mx - 2.5}px, ${my - 2.5}px)`;
  ring.style.left = cx + 'px';
  ring.style.top = cy + 'px';
  requestAnimationFrame(cursorLoop);
})();

// ── PRELOADER ──
let loadPct = 0;
const loaderEl = document.getElementById('loader-pct');

function preload() {
  if (loadPct < 100) {
    loadPct += Math.random() * 5 + 2;
    if (loadPct > 100) loadPct = 100;
    loaderEl.textContent = Math.round(loadPct) + '%';
    requestAnimationFrame(preload);
  } else {
    setTimeout(() => {
      document.getElementById('preloader').classList.add('done');
      heroEntrance();
    }, 500);
  }
}

// ── TEXT SPLITTING & HERO ENTRANCE ──
document.querySelectorAll('.juggle-text').forEach(el => {
  const text = el.textContent.trim();
  el.innerHTML = '';
  const wordSpan = document.createElement('span');
  wordSpan.className = 'word';
  let i = 0;
  text.split('').forEach(char => {
    if (char === ' ') {
      wordSpan.appendChild(document.createTextNode('\u00A0'));
    } else {
      const span = document.createElement('span');
      span.className = 'char';
      span.innerText = char;
      span.style.setProperty('--i', i);
      i++;
      span.style.opacity = '0';
      wordSpan.appendChild(span);
    }
  });
  el.appendChild(wordSpan);
});

function heroEntrance() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  // Set initial scattered 3D state
  const chars = document.querySelectorAll('.juggle-text .char');
  chars.forEach(char => {
    gsap.set(char, {
      x: (Math.random() - 0.5) * 1500,
      y: (Math.random() - 0.5) * 1500,
      z: -1000 - Math.random() * 2500,
      rotationX: (Math.random() - 0.5) * 720,
      rotationY: (Math.random() - 0.5) * 720,
      rotationZ: (Math.random() - 0.5) * 720,
      opacity: 0
    });
  });

  tl.to('.hero-name, .hero-tag', { opacity: 1, duration: 0.1 })
    .to('.char', { x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, opacity: 1, duration: 2.5, stagger: 0.02, onComplete: setupHeroScroll });

  // Stat counter (on hero)
  document.querySelectorAll('.stat-num').forEach(el => {
    const target = +el.dataset.count;
    if (!target) return;
    gsap.to(el, {
      innerText: target, duration: 2, delay: 1, snap: { innerText: 1 }, ease: 'power2.out',
      onUpdate() { el.innerText = target >= 1000 ? Math.round(+el.innerText).toLocaleString() + '+' : Math.round(+el.innerText); }
    });
  });
}

function setupHeroScroll() {
  // Scatter letters on scroll
  const chars = document.querySelectorAll('.juggle-text .char');
  chars.forEach(char => {
    gsap.to(char, {
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1
      },
      x: (Math.random() - 0.5) * 1500,
      y: (Math.random() - 0.5) * 1500,
      z: -1000 - Math.random() * 2500,
      rotationX: (Math.random() - 0.5) * 720,
      rotationY: (Math.random() - 0.5) * 720,
      rotationZ: (Math.random() - 0.5) * 720,
      opacity: 0,
      ease: 'power1.inOut'
    });
  });
}

// ── SCROLL → 3D SCENE ──
function setupScrollSync() {
  const totalHeight = document.documentElement.scrollHeight - window.innerHeight;

  window.addEventListener('scroll', () => {
    const progress = window.scrollY / totalHeight;
    updateScroll(progress);

    // Progress bar
    document.getElementById('scroll-progress').style.width = (progress * 100) + '%';
  });
}

// ── ZOOM TEXT PANEL ──
function setupZoomText() {
  const panel = document.getElementById('zoom-text');
  const steps = document.querySelectorAll('.zt');

  ScrollTrigger.create({
    trigger: '#zoom-earth',
    start: 'top top',
    end: 'bottom bottom',
    onEnter: () => panel.classList.add('vis'),
    onLeave: () => panel.classList.remove('vis'),
    onEnterBack: () => panel.classList.add('vis'),
    onLeaveBack: () => panel.classList.remove('vis')
  });

  steps.forEach((zt, i) => {
    const chars = zt.querySelectorAll('.char');

    // Set initial off-screen state
    chars.forEach(char => {
      gsap.set(char, { opacity: 0 });
    });

    const startPct = i * 33;
    const endPct = (i + 1) * 33;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#zoom-earth',
        start: `${startPct}% top`,
        end: `${endPct}% top`,
        scrub: 1
      }
    });

    // Loop through each character to apply independent random scattering
    chars.forEach((char) => {
      // Assemble text
      tl.fromTo(char,
        {
          x: (Math.random() - 0.5) * 2000,
          y: (Math.random() - 0.5) * 2000,
          z: -1000 - Math.random() * 2000,
          rotationX: (Math.random() - 0.5) * 720,
          rotationY: (Math.random() - 0.5) * 720,
          rotationZ: (Math.random() - 0.5) * 720,
          opacity: 0
        },
        {
          x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, opacity: 1,
          ease: 'power2.out', duration: 1
        },
        0 // Start exactly at timeline time 0
      );

      // Scatter text
      tl.to(char, {
        x: (Math.random() - 0.5) * 2000,
        y: (Math.random() - 0.5) * 2000,
        z: 500 + Math.random() * 1500, // Fly towards the camera!
        rotationX: (Math.random() - 0.5) * 720,
        rotationY: (Math.random() - 0.5) * 720,
        rotationZ: (Math.random() - 0.5) * 720,
        opacity: 0,
        ease: 'power2.in', duration: 1
      }, 2.0); // Start scattering after a 1.0s hold (at time 2.0)
    });
  });
}

// ── NAV VISIBILITY ──
function setupNav() {
  ScrollTrigger.create({
    trigger: '#about',
    start: 'top 80%',
    onEnter: () => document.getElementById('main-nav').classList.add('show'),
    onLeaveBack: () => document.getElementById('main-nav').classList.remove('show'),
  });
}

// ── CONTENT ANIMATIONS ──
function setupContentAnims() {
  // Interactive IDE logic
  const runBtn = document.getElementById('run-btn');
  const termText = document.getElementById('term-text');
  if (runBtn && termText) {
    const lines = [
      { t: '> python3 ashwin_portfolio.py', c: '#8c8069' },
      { t: '[✓] Compiling portfolio...', c: '#d4af37' },
      { t: '', c: '' },
      { t: '╔══════════════════════════════════════════╗', c: '#d4af37' },
      { t: '║     ASHWIN SHARMA — Portfolio v2.0       ║', c: '#d4af37' },
      { t: '╚══════════════════════════════════════════╝', c: '#d4af37' },
      { t: '', c: '' },
      { t: '┌─ PROFILE ─────────────────────────────────', c: '#e8bca3' },
      { t: '│ Role    : AI Engineer & ECE Innovator', c: '#e8e0d4' },
      { t: '│ Degree  : B.Tech ECE — Avanthi Institute', c: '#e8e0d4' },
      { t: '│ Cert    : ISRO-NRSC Certified (2025)', c: '#e8e0d4' },
      { t: '│ Stack   : Python · LangChain · Flask · IoT', c: '#e8e0d4' },
      { t: '└───────────────────────────────────────────', c: '#e8bca3' },
      { t: '', c: '' },
      { t: '┌─ TOP PROJECTS ────────────────────────────', c: '#c5a059' },
      { t: '│ [01] JARVIS — AI Virtual Assistant', c: '#e8e0d4' },
      { t: '│      Voice-powered NLP automation system', c: '#8c8069' },
      { t: '│ [02] ISRO-NRSC Kiosk — 9-Module Portal', c: '#e8e0d4' },
      { t: '│      Served 1,000+ users, Ollama LLM bot', c: '#8c8069' },
      { t: '│ [03] Smart Home Eye Blink Control', c: '#e8e0d4' },
      { t: '│      IoT + Arduino hands-free system', c: '#8c8069' },
      { t: '└───────────────────────────────────────────', c: '#c5a059' },
      { t: '', c: '' },
      { t: '┌─ EXPERIENCE ──────────────────────────────', c: '#b0a58e' },
      { t: '│ ISRO-NRSC, Hyderabad — Project Intern', c: '#e8e0d4' },
      { t: '│ Deployed LLM chatbot, CI/CD pipeline', c: '#8c8069' },
      { t: '│ Automated releases from 30min → <5min', c: '#8c8069' },
      { t: '└───────────────────────────────────────────', c: '#b0a58e' },
      { t: '', c: '' },
      { t: '> Mission: Engineer. Code. Build. Repeat. 🚀', c: '#d4af37' },
    ];

    runBtn.addEventListener('click', () => {
      if (runBtn.disabled) return;
      runBtn.disabled = true;
      runBtn.style.opacity = '0.5';
      runBtn.style.cursor = 'default';
      runBtn.innerText = '⏳ Running...';
      termText.innerHTML = '';

      let lineIdx = 0;
      const typeNextLine = () => {
        if (lineIdx >= lines.length) {
          runBtn.innerText = '✓ Complete';
          runBtn.style.background = 'linear-gradient(135deg,#b8860b,#d4af37)';
          runBtn.style.color = '#fff';
          return;
        }
        const line = lines[lineIdx];
        const span = document.createElement('div');
        span.style.color = line.c;
        span.style.opacity = '0';
        span.style.transform = 'translateX(-8px)';
        span.style.transition = 'all 0.3s ease';
        span.textContent = line.t;
        termText.appendChild(span);
        requestAnimationFrame(() => { span.style.opacity = '1'; span.style.transform = 'translateX(0)'; });
        // Auto-scroll
        const termOutput = document.getElementById('term-output');
        if (termOutput) termOutput.scrollTop = termOutput.scrollHeight;
        lineIdx++;
        setTimeout(typeNextLine, line.t ? 80 : 30);
      };
      setTimeout(typeNextLine, 400);
    });
  }

  // Skill cards
  document.querySelectorAll('.skill-card').forEach((c, i) => {
    gsap.from(c, { y: 40, opacity: 0, scrollTrigger: { trigger: c, start: 'top 85%' }, duration: .6, delay: i * .04 });
  });

  // Skill bar fill
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.querySelectorAll('.skill-fill').forEach(f => f.style.width = f.dataset.level + '%');
    });
  }, { threshold: .3 });
  document.querySelectorAll('.skill-card').forEach(c => obs.observe(c));

  // Project rows
  document.querySelectorAll('.proj-row').forEach((r, i) => {
    gsap.from(r, { y: 50, opacity: 0, scrollTrigger: { trigger: r, start: 'top 85%' }, duration: .7, delay: i * .08 });
  });

  // Timeline items
  document.querySelectorAll('.tl-item').forEach((item, i) => {
    gsap.to(item, { x: 0, opacity: 1, scrollTrigger: { trigger: item, start: 'top 80%' }, duration: .6, delay: i * .12 });
  });

  // Contact cards
  document.querySelectorAll('.contact-card').forEach((c, i) => {
    gsap.from(c, { y: 25, opacity: 0, scrollTrigger: { trigger: c, start: 'top 85%' }, duration: .5, delay: i * .08 });
  });

  // Section titles
  document.querySelectorAll('.s-title').forEach(t => {
    gsap.from(t, { y: 30, opacity: 0, scrollTrigger: { trigger: t, start: 'top 80%' }, duration: .7 });
  });
}

// ── 3D INTERACTIVE TILT ──
function setupInteractive() {
  document.querySelectorAll('.skill-card, .contact-card, .code-block').forEach(el => {
    el.addEventListener('mousemove', e => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `perspective(800px) translateY(-3px) rotateX(${-y * .04}deg) rotateY(${x * .04}deg)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });

  // Project row parallax
  document.querySelectorAll('.proj-row').forEach(row => {
    row.addEventListener('mousemove', e => {
      const rect = row.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const num = row.querySelector('.proj-num');
      if (num) num.style.transform = `translateX(${(x - .5) * 12}px)`;
    });
    row.addEventListener('mouseleave', () => {
      const num = row.querySelector('.proj-num');
      if (num) num.style.transform = '';
    });
  });

  // Cursor hover states
  document.querySelectorAll('a,button,.proj-row,.skill-card,.contact-card').forEach(el => {
    el.addEventListener('mouseenter', () => { ring.style.width = '56px'; ring.style.height = '56px'; ring.style.opacity = '.35'; });
    el.addEventListener('mouseleave', () => { ring.style.width = '40px'; ring.style.height = '40px'; ring.style.opacity = '1'; });
  });

  // Smooth nav links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute('href'));
      if (target) lenis.scrollTo(target, { duration: 1.5 });
    });
  });
}

// ── DAY/NIGHT TOGGLE ──
let darkMode = true;

function setupTheme() {
  const btn = document.getElementById('theme-toggle');
  const icon = document.getElementById('theme-icon');

  btn.addEventListener('click', () => {
    darkMode = !darkMode;
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
    icon.textContent = darkMode ? '☀️' : '🌙';
    setTheme(darkMode);
  });
}

// ── INIT ──
window.addEventListener('load', () => {
  renderAll();
  preload();
  setupScrollSync();
  setupZoomText();
  setupNav();
  setupTheme();

  // Delay content animations until content sections exist
  setTimeout(() => {
    setupContentAnims();
    setupInteractive();
  }, 200);
});

console.log('%c✦ ASHWIN SHARMA — Universe Portfolio', 'color:#d4a853;font-size:18px;font-weight:bold;font-family:serif');
