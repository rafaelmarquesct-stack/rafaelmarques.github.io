/**
 * ============================================================
 * RAFAEL MARQUES – PORTFOLIO | SCRIPT.JS
 * Animações, efeitos interativos e funcionalidades do portfólio
 * ============================================================
 */

/* ============================================================
   1. LOADING SCREEN – Simulação de terminal hacker
============================================================ */
(function initLoadingScreen() {
  const loadingScreen  = document.getElementById('loading-screen');
  const loaderLines    = document.getElementById('loader-lines');
  const loaderFill     = document.getElementById('loader-fill');
  const loaderReady    = document.getElementById('loader-ready');

  /** Linhas que serão exibidas no terminal de loading */
  const terminalLines = [
    { text: '> Initializing secure connection...', type: 'info',  delay: 0   },
    { text: '> Checking SSL certificate... OK',    type: 'ok',   delay: 250 },
    { text: '> Loading network modules...',        type: 'info',  delay: 480 },
    { text: '> TCP/IP stack initialized',          type: 'ok',   delay: 680 },
    { text: '> WARNING: High-skill profile detected', type: 'warn', delay: 880 },
    { text: '> Authenticating identity...',        type: 'info',  delay: 1080},
    { text: '> [PASS] Security clearance granted', type: 'ok',   delay: 1280},
    { text: '> Loading portfolio assets...',       type: 'info',  delay: 1480},
    { text: '> Rafael Marques // Security Engineer', type: 'ok', delay: 1700},
  ];

  /** Exibe cada linha com delay escalonado */
  terminalLines.forEach(({ text, type, delay }) => {
    setTimeout(() => {
      const line = document.createElement('div');
      line.classList.add('loader-line', type);
      line.textContent = text;
      loaderLines.appendChild(line);

      // Scroll automático para o final
      loaderLines.scrollTop = loaderLines.scrollHeight;

      // Atualiza barra de progresso proporcional ao index
      const idx     = terminalLines.indexOf(terminalLines.find(l => l.delay === delay));
      const pct     = Math.round(((idx + 1) / terminalLines.length) * 100);
      loaderFill.style.width = pct + '%';
    }, delay);
  });

  /** Após todas as linhas, exibe "ACCESS GRANTED" e some a tela */
  const totalDelay = terminalLines[terminalLines.length - 1].delay;

  setTimeout(() => {
    loaderFill.style.width = '100%';
    loaderReady.classList.add('visible');
  }, totalDelay + 200);

  setTimeout(() => {
    loadingScreen.classList.add('hidden');
    // Inicia animações de entrada do hero após o loading
    document.body.classList.add('loaded');
    initSkillBars(); // Anima barras de habilidade se visíveis
  }, totalDelay + 900);
})();


/* ============================================================
   2. CANVAS DE PARTÍCULAS NO FUNDO
============================================================ */
(function initParticles() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx    = canvas.getContext('2d');
  let W        = window.innerWidth;
  let H        = window.innerHeight;
  canvas.width  = W;
  canvas.height = H;

  /** Quantidade de partículas baseada na largura da tela */
  const numParticles = Math.min(Math.floor(W / 14), 100);

  /** Cria array de partículas com propriedades aleatórias */
  const particles = Array.from({ length: numParticles }, () => ({
    x:   Math.random() * W,
    y:   Math.random() * H,
    vx:  (Math.random() - 0.5) * 0.4,
    vy:  (Math.random() - 0.5) * 0.4,
    r:   Math.random() * 1.5 + 0.5,
    // Alternância de cores neon
    color: Math.random() > 0.6
      ? 'rgba(0,255,157,'
      : Math.random() > 0.5
        ? 'rgba(0,200,255,'
        : 'rgba(139,92,246,',
  }));

  /** Distância máxima para desenhar conexão entre partículas */
  const CONNECT_DIST = 130;

  function drawParticles() {
    ctx.clearRect(0, 0, W, H);

    // Move e desenha partículas
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      // Rebater nas bordas
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + '0.7)';
      ctx.fill();
    });

    // Linhas de conexão entre partículas próximas
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONNECT_DIST) {
          const alpha = (1 - dist / CONNECT_DIST) * 0.25;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,200,255,${alpha})`;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(drawParticles);
  }

  drawParticles();

  /** Redimensionar canvas ao mudar tamanho da janela */
  window.addEventListener('resize', () => {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width  = W;
    canvas.height = H;
  });
})();


/* ============================================================
   3. EFEITO TYPEWRITER – Textos rotativos no Hero
============================================================ */
(function initTypewriter() {
  const element = document.getElementById('typewriter-text');
  if (!element) return;

  /** Frases a serem exibidas em rotação */
  const phrases = [
    'Segurança da Informação & Infraestrutura',
    'Blue Team · Análise de Vulnerabilidades',
    'Pentest · Red Team em Formação',
    'Proteção de Ambientes Corporativos',
    'SOC · Monitoramento · SIEM',
    'eJPT em Preparação',
  ];

  let phraseIdx  = 0;
  let charIdx    = 0;
  let isDeleting = false;
  let typingSpeed = 55;

  function type() {
    const current = phrases[phraseIdx];

    if (isDeleting) {
      element.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      typingSpeed = 30;
    } else {
      element.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      typingSpeed = 55;
    }

    if (!isDeleting && charIdx === current.length) {
      // Pausa antes de deletar
      typingSpeed = 1800;
      isDeleting  = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx  = (phraseIdx + 1) % phrases.length;
      typingSpeed = 400;
    }

    setTimeout(type, typingSpeed);
  }

  // Aguarda loading screen sair
  setTimeout(type, 3200);
})();


/* ============================================================
   4. NAVEGAÇÃO – Scroll ativo, mobile toggle e header scroll
============================================================ */
(function initNavigation() {
  const header    = document.getElementById('main-header');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks  = document.getElementById('nav-links');
  const allLinks  = document.querySelectorAll('.nav-link');

  /** Header com sombra ao rolar */
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 60);

    // Botão voltar ao topo
    const backBtn = document.getElementById('back-to-top');
    if (backBtn) backBtn.classList.toggle('visible', window.scrollY > 400);

    // Atualiza link ativo no menu conforme posição
    updateActiveLink();
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  /** Atualiza o link ativo baseado na seção visível */
  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    let currentId  = '';

    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 100 && rect.bottom > 100) {
        currentId = section.id;
      }
    });

    allLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === currentId);
    });
  }

  /** Toggle do menu mobile */
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  /** Fechar menu ao clicar em um link (mobile) */
  allLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /** Fechar menu ao clicar fora (mobile) */
  document.addEventListener('click', (e) => {
    if (!header.contains(e.target)) {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
})();


/* ============================================================
   5. SCROLL REVEAL – Anima elementos ao entrar na viewport
============================================================ */
(function initScrollReveal() {
  const revealItems = document.querySelectorAll('.reveal');

  if (!revealItems.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // Anima apenas uma vez
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealItems.forEach(item => observer.observe(item));
})();


/* ============================================================
   6. BARRAS DE HABILIDADE – Animação progressiva
============================================================ */
function initSkillBars() {
  const fills = document.querySelectorAll('.skill-fill');
  if (!fills.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const level = entry.target.dataset.level || '0';
          entry.target.style.width = level + '%';
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  fills.forEach(fill => observer.observe(fill));
}

// Também inicializa quando a seção de skills entra na view
(function () {
  const skillsSection = document.getElementById('skills');
  if (!skillsSection) return;

  const obs = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        initSkillBars();
        obs.disconnect();
      }
    },
    { threshold: 0.1 }
  );

  obs.observe(skillsSection);
})();


/* ============================================================
   7. TABS DO LABORATÓRIO
============================================================ */
(function initLabTabs() {
  const tabs   = document.querySelectorAll('.lab-tab');
  const panels = document.querySelectorAll('.lab-panel');

  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.tab;

      // Remove active de todos
      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });

      panels.forEach(p => {
        p.classList.remove('active');
        p.hidden = true;
      });

      // Ativa o selecionado
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      const target = document.getElementById(targetId);
      if (target) {
        target.classList.add('active');
        target.hidden = false;

        // Reanima elementos reveal dentro do painel
        target.querySelectorAll('.reveal').forEach(el => {
          el.classList.remove('visible');
          setTimeout(() => el.classList.add('visible'), 50);
        });
      }
    });
  });
})();


/* ============================================================
   8. BOTÕES COPIAR CÓDIGO
============================================================ */
(function initCopyButtons() {
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId   = btn.dataset.target;
      const codeBlock  = document.getElementById(targetId);
      if (!codeBlock) return;

      /** Copia o texto sem as tags HTML */
      const rawText = codeBlock.innerText || codeBlock.textContent;

      navigator.clipboard.writeText(rawText)
        .then(() => {
          btn.textContent = '✓ Copiado!';
          btn.classList.add('copied');
          setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-copy"></i> Copiar';
            btn.classList.remove('copied');
          }, 2200);
        })
        .catch(() => {
          // Fallback para navegadores sem clipboard API
          const ta = document.createElement('textarea');
          ta.value = rawText;
          ta.style.position = 'fixed';
          ta.style.opacity  = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          btn.textContent = '✓ Copiado!';
          setTimeout(() => { btn.innerHTML = '<i class="fas fa-copy"></i> Copiar'; }, 2200);
        });
    });
  });
})();


/* ============================================================
   9. FORMULÁRIO DE CONTATO – Abre cliente de e-mail
============================================================ */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name    = form.querySelector('#contact-name').value.trim();
    const email   = form.querySelector('#contact-email').value.trim();
    const subject = form.querySelector('#contact-subject').value.trim();
    const message = form.querySelector('#contact-message').value.trim();

    // Validação simples
    if (!name || !email || !message) {
      showFormFeedback(form, 'Por favor, preencha nome, e-mail e mensagem.', 'error');
      return;
    }

    if (!isValidEmail(email)) {
      showFormFeedback(form, 'Digite um e-mail válido.', 'error');
      return;
    }

    /** Monta link mailto com os dados do formulário */
    const mailTo  = 'rafaelmarques@email.com'; // ✏️ EDITAR: seu e-mail real
    const subLine = subject || `Contato via portfólio – ${name}`;
    const body    = `Olá Rafael,\n\nNome: ${name}\nE-mail: ${email}\n\n${message}\n\n---\nEnviado via portfólio`;

    const mailtoURL = `mailto:${mailTo}?subject=${encodeURIComponent(subLine)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoURL;

    showFormFeedback(form, '✓ Abrindo seu cliente de e-mail...', 'success');
    form.reset();
  });

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showFormFeedback(form, message, type) {
    let feedback = form.querySelector('.form-feedback');
    if (!feedback) {
      feedback = document.createElement('p');
      feedback.classList.add('form-feedback');
      feedback.style.cssText = `
        font-family: 'Share Tech Mono', monospace;
        font-size: 0.85rem;
        padding: 0.6rem 1rem;
        border-radius: 6px;
        margin-top: 0.5rem;
      `;
      form.appendChild(feedback);
    }

    feedback.textContent = message;

    if (type === 'success') {
      feedback.style.color      = 'var(--neon-green)';
      feedback.style.background = 'rgba(0,255,157,0.08)';
      feedback.style.border     = '1px solid rgba(0,255,157,0.2)';
    } else {
      feedback.style.color      = 'var(--neon-red)';
      feedback.style.background = 'rgba(255,68,68,0.08)';
      feedback.style.border     = '1px solid rgba(255,68,68,0.2)';
    }

    setTimeout(() => {
      if (feedback && feedback.parentNode) feedback.remove();
    }, 4500);
  }
})();


/* ============================================================
   10. BOTÃO VOLTAR AO TOPO
============================================================ */
(function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ============================================================
   11. ANO ATUAL NO FOOTER
============================================================ */
(function setFooterYear() {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();


/* ============================================================
   12. SMOOTH SCROLL PARA LINKS INTERNOS
============================================================ */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      // Offset para compensar o header fixo
      const headerHeight = document.getElementById('main-header')?.offsetHeight || 64;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ============================================================
   13. EFEITO HOVER NOS CARDS (GLOW CURSOR TRACKING)
============================================================ */
(function initCardGlow() {
  const cards = document.querySelectorAll(
    '.project-card, .cert-card, .blog-card, .skill-block, .timeline-content'
  );

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect  = card.getBoundingClientRect();
      const x     = e.clientX - rect.left;
      const y     = e.clientY - rect.top;

      // Aplica gradiente radial seguindo o cursor
      card.style.backgroundImage = `radial-gradient(
        400px circle at ${x}px ${y}px,
        rgba(0,255,157,0.04),
        transparent 60%
      )`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.backgroundImage = '';
    });
  });
})();


/* ============================================================
   14. TEXTO DA SEÇÃO LAB – ANIMAÇÃO DE DIGITAÇÃO NO CÓDIGO
      (efeito visual quando o painel é exibido)
============================================================ */
(function initLabCodeHighlight() {
  // Aplica animação de fade-in ao código quando a seção de lab entra na viewport
  const labSection = document.getElementById('lab');
  if (!labSection) return;

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        // Adiciona classe para ativar animação nas pré-tags visíveis
        labSection.querySelectorAll('pre').forEach((pre, i) => {
          pre.style.opacity    = '0';
          pre.style.transition = `opacity 0.5s ease ${i * 0.1}s`;
          setTimeout(() => { pre.style.opacity = '1'; }, 100 + i * 100);
        });
        observer.disconnect();
      }
    },
    { threshold: 0.1 }
  );

  observer.observe(labSection);
})();


/* ============================================================
   15. CONTADOR DE ESTATÍSTICAS (HERO OPCIONAL)
      – Preparado para futura adição de números de destaque
============================================================ */
function animateCounter(element, target, duration = 1500) {
  let start     = 0;
  const step    = target / (duration / 16);
  const counter = setInterval(() => {
    start += step;
    if (start >= target) {
      element.textContent = target;
      clearInterval(counter);
    } else {
      element.textContent = Math.floor(start);
    }
  }, 16);
}


/* ============================================================
   16. DETECÇÃO DE PREFERÊNCIA DE MOVIMENTO REDUZIDO
============================================================ */
(function respectMotionPreference() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    // Remove animações de canvas e transition-heavy
    const canvas = document.getElementById('bg-canvas');
    if (canvas) canvas.style.display = 'none';

    // Remove animações de fade-in-up
    document.querySelectorAll('.fade-in-up').forEach(el => {
      el.style.opacity   = '1';
      el.style.transform = 'none';
    });
  }
})();


/* ============================================================
   17. CONSOLE EASTER EGG – Mensagem para devs que abrirem o console
============================================================ */
(function consoleEasterEgg() {
  const style1 = 'color:#00ff9d;font-size:18px;font-weight:bold;font-family:monospace';
  const style2 = 'color:#00c8ff;font-size:12px;font-family:monospace';
  const styleW = 'color:#ffcc00;font-size:11px;font-family:monospace';

  console.log('%c⚡ Rafael Marques | Security Portfolio', style1);
  console.log('%c// Você encontrou o console. Impressionante! 🎯', style2);
  console.log('%c// Curioso por segurança? Me manda uma mensagem!', style2);
  console.log('%c// rafaelmarques@email.com', styleW);
  console.log('%c// github.com/rafaelmarques-sec', styleW);
})();
