/* ============================================================
   Devinda Dasun Portfolio — script.js
   ============================================================ */

   'use strict';

   /* ──────────────────────────────────────────
      1.  Animated Canvas Background
      ────────────────────────────────────────── */
   (function initCanvas() {
     const canvas = document.getElementById('bg-canvas');
     if (!canvas) return;
   
     const ctx = canvas.getContext('2d');
     let W, H, particles = [], animId;
   
     const PARTICLE_COUNT = 90;
     const CONNECT_DIST   = 140;
     const ACCENT_COLOR   = '0, 212, 255';
   
     function resize() {
       W = canvas.width  = window.innerWidth;
       H = canvas.height = window.innerHeight;
     }
   
     class Particle {
       constructor() { this.reset(true); }
   
       reset(initial) {
         this.x   = Math.random() * W;
         this.y   = initial ? Math.random() * H : H + 5;
         this.vx  = (Math.random() - 0.5) * 0.35;
         this.vy  = -(Math.random() * 0.4 + 0.1);
         this.r   = Math.random() * 1.8 + 0.5;
         this.a   = Math.random() * 0.6 + 0.1;
         this.life = 0;
       }
   
       update() {
         this.x += this.vx;
         this.y += this.vy;
         this.life++;
   
         // soft mouse attraction
         if (mouse.x !== null) {
           const dx = mouse.x - this.x;
           const dy = mouse.y - this.y;
           const d  = Math.sqrt(dx * dx + dy * dy);
           if (d < 200) {
             this.vx += (dx / d) * 0.008;
             this.vy += (dy / d) * 0.008;
           }
         }
   
         // speed clamp
         const spd = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
         if (spd > 1) { this.vx /= spd; this.vy /= spd; }
   
         if (this.y < -10 || this.x < -20 || this.x > W + 20) this.reset(false);
       }
   
       draw() {
         ctx.beginPath();
         ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
         ctx.fillStyle = `rgba(${ACCENT_COLOR}, ${this.a})`;
         ctx.fill();
       }
     }
   
     const mouse = { x: null, y: null };
     window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
     window.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });
   
     function initParticles() {
       particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
     }
   
     function drawConnections() {
       for (let i = 0; i < particles.length; i++) {
         for (let j = i + 1; j < particles.length; j++) {
           const dx = particles[i].x - particles[j].x;
           const dy = particles[i].y - particles[j].y;
           const d  = Math.sqrt(dx * dx + dy * dy);
           if (d < CONNECT_DIST) {
             const alpha = (1 - d / CONNECT_DIST) * 0.18;
             ctx.beginPath();
             ctx.moveTo(particles[i].x, particles[i].y);
             ctx.lineTo(particles[j].x, particles[j].y);
             ctx.strokeStyle = `rgba(${ACCENT_COLOR}, ${alpha})`;
             ctx.lineWidth   = 0.6;
             ctx.stroke();
           }
         }
       }
     }
   
     function loop() {
       ctx.clearRect(0, 0, W, H);
       particles.forEach(p => { p.update(); p.draw(); });
       drawConnections();
       animId = requestAnimationFrame(loop);
     }
   
     window.addEventListener('resize', () => {
       cancelAnimationFrame(animId);
       resize();
       initParticles();
       loop();
     });
   
     resize();
     initParticles();
     loop();
   })();
   
   
   /* ──────────────────────────────────────────
      2.  Navbar — scroll effect & active link
      ────────────────────────────────────────── */
   (function initNavbar() {
     const navbar   = document.getElementById('navbar');
     const sections = document.querySelectorAll('section[id]');
     const links    = document.querySelectorAll('.nav-links a');
   
     function onScroll() {
       // Scrolled class
       navbar.classList.toggle('scrolled', window.scrollY > 20);
   
       // Active link highlight
       let current = '';
       sections.forEach(sec => {
         if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
       });
       links.forEach(a => {
         a.classList.toggle('active', a.getAttribute('href') === '#' + current);
       });
     }
   
     window.addEventListener('scroll', onScroll, { passive: true });
     onScroll();
   
     // Smooth scroll for all nav links
     document.querySelectorAll('a[href^="#"]').forEach(a => {
       a.addEventListener('click', e => {
         const target = document.querySelector(a.getAttribute('href'));
         if (!target) return;
         e.preventDefault();
         target.scrollIntoView({ behavior: 'smooth', block: 'start' });
         // Close mobile menu if open
         document.querySelector('.nav-links')?.classList.remove('mobile-open');
       });
     });
   
     // Mobile hamburger
     const hamburger = document.querySelector('.nav-hamburger');
     const navLinks  = document.querySelector('.nav-links');
     if (hamburger) {
       hamburger.addEventListener('click', () => {
         navLinks.classList.toggle('mobile-open');
       });
     }
   
     // Inject hamburger button if not in HTML
     if (!document.querySelector('.nav-hamburger')) {
       const btn = document.createElement('button');
       btn.className = 'nav-hamburger';
       btn.setAttribute('aria-label', 'Toggle menu');
       btn.innerHTML = '<span></span><span></span><span></span>';
       navbar.appendChild(btn);
   
       btn.addEventListener('click', () => {
         navLinks.classList.toggle('mobile-open');
       });
     }
   })();
   
   
   /* ──────────────────────────────────────────
      3.  Scroll Reveal
      ────────────────────────────────────────── */
   (function initReveal() {
     const els = document.querySelectorAll('.reveal');
     if (!els.length) return;
   
     const io = new IntersectionObserver(entries => {
       entries.forEach((entry, i) => {
         if (entry.isIntersecting) {
           // Stagger siblings
           const siblings = [...entry.target.parentElement.querySelectorAll('.reveal:not(.visible)')];
           const delay = siblings.indexOf(entry.target) * 80;
           setTimeout(() => entry.target.classList.add('visible'), delay);
           io.unobserve(entry.target);
         }
       });
     }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
   
     els.forEach(el => io.observe(el));
   })();
   
   
   /* ──────────────────────────────────────────
      4.  Project Modal
      ────────────────────────────────────────── */
   (function initProjectModal() {
     const overlay   = document.getElementById('project-modal');
     const closeBtn  = document.getElementById('modal-close-btn');
     const modalTitle = document.getElementById('modal-title');
     const modalDesc  = document.getElementById('modal-desc');
     const modalTags  = document.getElementById('modal-tags');
     const modalLive  = document.getElementById('modal-live');
     const modalGH    = document.getElementById('modal-github');
     const modalEmoji = document.getElementById('modal-emoji');
     const modalThumb = document.getElementById('modal-thumb');
   
     if (!overlay) return;
   
     function openModal(card) {
       const { title, desc, tags, live, github, emoji, thumb } = card.dataset;
   
       if (modalTitle)  modalTitle.textContent  = title  || '';
       if (modalDesc)   modalDesc.textContent   = desc   || '';
       if (modalEmoji)  modalEmoji.textContent  = emoji  || '🌐';
   
       // Apply thumb background class
       if (modalThumb) {
         modalThumb.className = `modal-thumb${thumb ? ' ' + thumb : ''}`;
       }
   
       // Tags
       if (modalTags) {
         modalTags.innerHTML = (tags || '').split(',')
           .map(t => `<span class="ptag">${t.trim()}</span>`)
           .join('');
       }
   
       // Links
       if (modalLive)  { modalLive.href  = live   || '#'; modalLive.style.display  = live   && live   !== '#' ? '' : 'none'; }
       if (modalGH)    { modalGH.href    = github || '#'; modalGH.style.display    = github && github !== '#' ? '' : 'none'; }
   
       overlay.setAttribute('aria-hidden', 'false');
       overlay.classList.add('open');
       document.body.style.overflow = 'hidden';
     }
   
     function closeModal() {
       overlay.classList.remove('open');
       overlay.setAttribute('aria-hidden', 'true');
       document.body.style.overflow = '';
     }
   
     document.querySelectorAll('.project-card').forEach(card => {
       card.addEventListener('click', () => openModal(card));
       card.setAttribute('role', 'button');
       card.setAttribute('tabindex', '0');
       card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') openModal(card); });
     });
   
     closeBtn?.addEventListener('click', closeModal);
     overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
     document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
   })();
   
   
   /* ──────────────────────────────────────────
      5.  CV / Download Button Modal
      ────────────────────────────────────────── */
   (function initCVTrigger() {
     const triggerBtn = document.getElementById('show-cv-btn');
     if (!triggerBtn) return;
   
     // Create CV modal dynamically
     const cvOverlay = document.createElement('div');
     cvOverlay.className = 'cv-modal-overlay';
     cvOverlay.innerHTML = `
       <div class="cv-modal-box">
         <h3>Download CV</h3>
         <p>Get a copy of my latest resume to learn more about my experience and skills.</p>
         <div class="cv-modal-actions">
           <a href="cv.pdf" download class="btn-primary" id="cv-download-link">⬇ Download PDF</a>
           <button class="btn-outline" id="cv-cancel-btn">Cancel</button>
         </div>
       </div>
     `;
     document.body.appendChild(cvOverlay);
   
     function openCV()  { cvOverlay.classList.add('open'); document.body.style.overflow = 'hidden'; }
     function closeCV() { cvOverlay.classList.remove('open'); document.body.style.overflow = ''; }
   
     triggerBtn.addEventListener('click', openCV);
     document.getElementById('cv-cancel-btn')?.addEventListener('click', closeCV);
     cvOverlay.addEventListener('click', e => { if (e.target === cvOverlay) closeCV(); });
     document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCV(); });
   })();
   
   
   /* ──────────────────────────────────────────
      6.  "Hire Me" button → contact scroll
      ────────────────────────────────────────── */
   (function initHireMe() {
     const hireBtn = document.querySelector('.nav-hire');
     const contact = document.getElementById('contact');
     if (!hireBtn || !contact) return;
   
     hireBtn.addEventListener('click', () => {
       contact.scrollIntoView({ behavior: 'smooth', block: 'start' });
     });
   })();
   
   
   /* ──────────────────────────────────────────
      7.  Inject missing sections if not in HTML
          (Services, Tech Stack, Contact, Footer)
      ────────────────────────────────────────── */
   (function injectMissingSections() {
     // Only inject sections that don't already exist
     function sectionExists(id) { return !!document.getElementById(id); }
   
     /* ── Services ── */
     if (!sectionExists('services')) {
       const services = [
         { icon: '🌐', title: 'Web Development', desc: 'Building fast, responsive, modern websites using HTML, CSS, and JavaScript.' },
         { icon: '🤖', title: 'AI Solutions',    desc: 'Integrating AI and ML tools to create smart, data-driven applications.' },
         { icon: '🎨', title: 'UI / UX Design',  desc: 'Crafting clean, intuitive interfaces with great user experience in mind.' },
         { icon: '⚙️', title: 'Backend & APIs',  desc: 'Developing robust Node.js backends and RESTful APIs for web apps.' },
       ];
   
       const sec = document.createElement('section');
       sec.id = 'services';
       sec.innerHTML = `
         <div class="section-inner">
           <div class="section-label reveal">What I Do</div>
           <h2 class="section-heading reveal">Services</h2>
           <div class="services-grid">
             ${services.map(s => `
               <div class="service-card reveal">
                 <div class="service-icon">${s.icon}</div>
                 <h3>${s.title}</h3>
                 <p>${s.desc}</p>
               </div>`).join('')}
           </div>
         </div>`;
   
       // Insert before #tech-stack or #projects
       const anchor = document.getElementById('tech-stack') || document.getElementById('projects');
       anchor?.parentNode.insertBefore(sec, anchor);
     }
   
     /* ── Tech Stack ── */
     if (!sectionExists('tech-stack')) {
       const tech = [
         { icon: '🟥', name: 'HTML5'      },
         { icon: '🟦', name: 'CSS3'       },
         { icon: '🟨', name: 'JavaScript' },
         { icon: '⚛️', name: 'React'      },
         { icon: '🟩', name: 'Node.js'    },
         { icon: '🐍', name: 'Python'     },
         { icon: '🤖', name: 'AI / ML'    },
         { icon: '🔮', name: 'Vercel'     },
         { icon: '🐙', name: 'Git'        },
         { icon: '🗄️', name: 'SQL'        },
       ];
   
       const sec = document.createElement('section');
       sec.id = 'tech-stack';
       sec.innerHTML = `
         <div class="section-inner">
           <div class="section-label reveal">Tools I Use</div>
           <h2 class="section-heading reveal">Skills</h2>
           <div class="tech-grid">
             ${tech.map(t => `
               <div class="tech-item reveal">
                 <span class="t-icon">${t.icon}</span>
                 <span class="t-name">${t.name}</span>
               </div>`).join('')}
           </div>
         </div>`;
   
       const anchor = document.getElementById('projects');
       anchor?.parentNode.insertBefore(sec, anchor);
     }
   
     /* ── Contact ── */
     if (!sectionExists('contact')) {
       const sec = document.createElement('section');
       sec.id = 'contact';
       sec.innerHTML = `
         <div class="section-inner">
           <div class="contact-wrapper reveal">
             <div class="section-label">Get In Touch</div>
             <h2 class="section-heading">Contact</h2>
             <form class="contact-form" id="contact-form" novalidate>
               <div class="form-group">
                 <label for="cf-name">Name</label>
                 <input type="text" id="cf-name" name="name" placeholder="Your name" required>
               </div>
               <div class="form-group">
                 <label for="cf-email">Email</label>
                 <input type="email" id="cf-email" name="email" placeholder="your@email.com" required>
               </div>
               <div class="form-group">
                 <label for="cf-msg">Message</label>
                 <textarea id="cf-msg" name="message" placeholder="What's on your mind?" required></textarea>
               </div>
               <button type="submit" class="btn-primary">Send Message ✉️</button>
               <p id="cf-status" style="font-size:.85rem;color:var(--muted);margin-top:.3rem;display:none;"></p>
             </form>
           </div>
         </div>`;
   
       document.querySelector('#projects')?.after(sec);
     }
   
     /* ── Footer year ── */
     const yearEl = document.getElementById('footer-year');
     if (yearEl) yearEl.textContent = new Date().getFullYear();
   
     // Re-observe new .reveal elements
     const io = new IntersectionObserver(entries => {
       entries.forEach(entry => {
         if (entry.isIntersecting) {
           entry.target.classList.add('visible');
           io.unobserve(entry.target);
         }
       });
     }, { threshold: 0.12 });
   
     document.querySelectorAll('.reveal:not(.visible)').forEach(el => io.observe(el));
   })();
   
   
   /* ──────────────────────────────────────────
      8.  Contact Form (basic client-side)
      ────────────────────────────────────────── */
   document.addEventListener('submit', function(e) {
     if (e.target.id !== 'contact-form') return;
     e.preventDefault();
   
     const status = document.getElementById('cf-status');
     const btn    = e.target.querySelector('button[type="submit"]');
   
     btn.textContent = 'Sending…';
     btn.disabled    = true;
   
     // Simulate async send — replace with real fetch/EmailJS/etc.
     setTimeout(() => {
       btn.textContent = 'Send Message ✉️';
       btn.disabled    = false;
       e.target.reset();
   
       if (status) {
         status.textContent = '✅ Message sent! I\'ll get back to you soon.';
         status.style.display = 'block';
         status.style.color   = 'var(--accent)';
         setTimeout(() => { status.style.display = 'none'; }, 5000);
       }
     }, 1400);
   });
   
   
   /* ──────────────────────────────────────────
      9.  Typing animation for hero eyebrow
      ────────────────────────────────────────── */
   (function initTyping() {
     const el = document.querySelector('.hero-eyebrow');
     if (!el) return;
   
     const phrases = [
       'Web Developer & AI Enthusiast',
       'UI / UX Designer',
       'Problem Solver',
       'Open Source Contributor',
     ];
   
     let pi = 0, ci = 0, deleting = false;
     const baseText = el.innerHTML; // preserve the ::before pseudo element content
   
     function tick() {
       const phrase = phrases[pi];
       el.textContent = deleting ? phrase.slice(0, ci--) : phrase.slice(0, ci++);
   
       let delay = deleting ? 45 : 85;
   
       if (!deleting && ci > phrase.length) {
         deleting = true;
         delay = 1800;
       } else if (deleting && ci < 0) {
         deleting = false;
         pi = (pi + 1) % phrases.length;
         delay = 350;
       }
   
       setTimeout(tick, delay);
     }
   
     setTimeout(tick, 1200);
   })();
   
   document.getElementById('show-cv-btn').addEventListener('click', () => {
     window.open('assets/files/Devinda_Dasun_CV_Final (2).pdf', '_blank');
   });