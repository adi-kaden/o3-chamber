// O3 Clinic - Enhanced Interactive Scripts
// Modern animations, micro-interactions, and smooth UX

document.addEventListener('DOMContentLoaded', () => {
  // ===== Navigation =====
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const nav = document.getElementById('nav');

  // Mobile menu toggle
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
      document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });

    // Close menu on link click
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // Nav scroll effect with throttle
  let lastScroll = 0;
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 50) {
          nav.classList.add('scrolled');
        } else {
          nav.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
        ticking = false;
      });
      ticking = true;
    }
  });

  // ===== Scroll Animations =====
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.1
  };

  const animateOnScroll = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    animateOnScroll.observe(el);
  });

  // ===== Parallax Background Effect =====
  const bgMesh = document.querySelector('.bg-mesh');

  if (bgMesh && window.innerWidth > 768) {
    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 30;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 30;
    });

    function animateBackground() {
      currentX += (mouseX - currentX) * 0.05;
      currentY += (mouseY - currentY) * 0.05;
      bgMesh.style.transform = `translate(${currentX}px, ${currentY}px)`;
      requestAnimationFrame(animateBackground);
    }
    animateBackground();
  }

  // ===== Stats Counter Animation =====
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-number').forEach(stat => {
    statsObserver.observe(stat);
  });

  function animateCounter(element) {
    const text = element.textContent;
    const match = text.match(/(\d+\.?\d*)/);
    if (!match) return;

    const number = parseFloat(match[1]);
    const prefix = text.substring(0, text.indexOf(match[1]));
    const suffix = text.substring(text.indexOf(match[1]) + match[1].length);
    const decimals = match[1].includes('.') ? match[1].split('.')[1].length : 0;
    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth animation
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = number * easeOut;

      element.textContent = prefix + current.toFixed(decimals) + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = text;
      }
    }

    requestAnimationFrame(update);
  }

  // ===== Waitlist Form =====
  // Note: The inline waitlist form on index.html is handled by inline script in that file
  // This section is kept for any other pages that might use the waitlistForm ID without inline handling
  const waitlistForm = document.getElementById('waitlistForm');
  const formSuccess = document.getElementById('formSuccess');

  // Skip if form already has inline handler (check for data attribute)
  if (waitlistForm && !waitlistForm.dataset.hasHandler) {
    waitlistForm.dataset.hasHandler = 'true';
    waitlistForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(waitlistForm);
      const name = formData.get('name');
      const email = formData.get('email');

      const submitBtn = waitlistForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Submitting...';
      submitBtn.disabled = true;

      // Submit to Airtable if function exists
      if (typeof submitToAirtable === 'function') {
        submitToAirtable(name, email)
          .then(result => {
            // Store in localStorage as backup
            const waitlist = JSON.parse(localStorage.getItem('o3_waitlist') || '[]');
            waitlist.push({ name, email, timestamp: new Date().toISOString() });
            localStorage.setItem('o3_waitlist', JSON.stringify(waitlist));

            // Show success
            waitlistForm.style.display = 'none';
            formSuccess.classList.add('show');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
          })
          .catch(error => {
            console.error('Submission error:', error);
            alert('Sorry, there was an error submitting. Please try again.');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
          });
      } else {
        // Fallback to localStorage only
        const waitlist = JSON.parse(localStorage.getItem('o3_waitlist') || '[]');
        waitlist.push({ name, email, timestamp: new Date().toISOString() });
        localStorage.setItem('o3_waitlist', JSON.stringify(waitlist));

        waitlistForm.style.display = 'none';
        formSuccess.classList.add('show');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    });
  }

  // ===== Smooth Scroll for Anchor Links =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;

      // Skip #waitlist - handled by modal popup
      if (href === '#waitlist') {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      const target = document.querySelector(href);

      if (target) {
        const navHeight = nav ? nav.offsetHeight : 0;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ===== Card Tilt Effect =====
  const cards = document.querySelectorAll('.device-card, .benefit-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      if (window.innerWidth < 1024) return;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = (y - centerY) / 20;
      const rotateY = (centerX - x) / 20;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // ===== Button Ripple Effect =====
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const ripple = document.createElement('span');
      ripple.style.cssText = `
        position: absolute;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
        left: ${x}px;
        top: ${y}px;
        width: 100px;
        height: 100px;
        margin-left: -50px;
        margin-top: -50px;
      `;

      this.appendChild(ripple);

      setTimeout(() => ripple.remove(), 600);
    });
  });

  // Add ripple animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes ripple {
      to {
        transform: scale(4);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);

  // ===== Magnetic Button Effect =====
  document.querySelectorAll('.btn-primary').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      if (window.innerWidth < 1024) return;

      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px) translateY(-3px) scale(1.02)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  // ===== Typing Effect for Hero =====
  const heroTitle = document.querySelector('.hero h1');
  if (heroTitle && heroTitle.textContent.includes('More Oxygen')) {
    // Add cursor effect to emphasize the title
    heroTitle.style.position = 'relative';
  }

  // ===== Preload critical assets =====
  const preloadImages = () => {
    const images = document.querySelectorAll('img[src]');
    images.forEach(img => {
      if (img.src) {
        const preload = new Image();
        preload.src = img.src;
      }
    });
  };
  preloadImages();

  // ===== Reduced Motion Support =====
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (prefersReducedMotion.matches) {
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      el.classList.add('visible');
    });

    document.querySelectorAll('.particle').forEach(p => {
      p.style.animation = 'none';
    });
  }

  // ===== Page Load Animation =====
  document.body.classList.add('loaded');

  // ===== Touch Device Detection =====
  if ('ontouchstart' in window) {
    document.body.classList.add('touch-device');
  }

  // ===== Lazy Loading for Images =====
  if ('IntersectionObserver' in window) {
    const lazyImages = document.querySelectorAll('img[data-src]');

    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      });
    });

    lazyImages.forEach(img => imageObserver.observe(img));
  }

  // ===== Cursor Trail Effect (Desktop only) =====
  if (window.innerWidth > 1024) {
    const cursor = document.createElement('div');
    cursor.className = 'cursor-trail';
    cursor.style.cssText = `
      position: fixed;
      width: 20px;
      height: 20px;
      border: 2px solid rgba(102, 247, 250, 0.5);
      border-radius: 50%;
      pointer-events: none;
      transform: translate(-50%, -50%);
      transition: width 0.3s, height 0.3s, border-color 0.3s;
      z-index: 9999;
      mix-blend-mode: difference;
    `;
    document.body.appendChild(cursor);

    let cursorX = 0;
    let cursorY = 0;
    let currentCursorX = 0;
    let currentCursorY = 0;

    document.addEventListener('mousemove', (e) => {
      cursorX = e.clientX;
      cursorY = e.clientY;
    });

    function animateCursor() {
      currentCursorX += (cursorX - currentCursorX) * 0.15;
      currentCursorY += (cursorY - currentCursorY) * 0.15;
      cursor.style.left = currentCursorX + 'px';
      cursor.style.top = currentCursorY + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Expand cursor on interactive elements
    const interactiveElements = document.querySelectorAll('a, button, .device-card, .benefit-card');
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.style.width = '40px';
        cursor.style.height = '40px';
        cursor.style.borderColor = 'rgba(102, 247, 250, 0.8)';
      });
      el.addEventListener('mouseleave', () => {
        cursor.style.width = '20px';
        cursor.style.height = '20px';
        cursor.style.borderColor = 'rgba(102, 247, 250, 0.5)';
      });
    });
  }

  // ===== Chamber Image Slider =====
  const chamberSliderEl = document.querySelector('.chamber-slider');
  if (chamberSliderEl) {
    window.chamberSlides = chamberSliderEl.querySelectorAll('.slide');
    window.chamberDots = chamberSliderEl.querySelectorAll('.dot');
    window.chamberCurrent = 0;

    window.chamberGoTo = function(index) {
      if (index >= window.chamberSlides.length) index = 0;
      if (index < 0) index = window.chamberSlides.length - 1;

      window.chamberSlides.forEach(function(slide, i) {
        slide.style.opacity = i === index ? '1' : '0';
        slide.style.zIndex = i === index ? '1' : '0';
      });

      window.chamberDots.forEach(function(dot, i) {
        dot.style.background = i === index ? '#66f7fa' : 'rgba(255,255,255,0.2)';
        dot.style.boxShadow = i === index ? '0 0 12px rgba(102,247,250,0.6)' : 'none';
        dot.style.transform = i === index ? 'scale(1.2)' : 'scale(1)';
      });

      window.chamberCurrent = index;
    };

    // Click on dots
    window.chamberDots.forEach(function(dot, index) {
      dot.addEventListener('click', function() {
        window.chamberGoTo(index);
      });
    });

    // Auto-slide every 1.5 seconds
    setInterval(function() {
      window.chamberCurrent = (window.chamberCurrent + 1) % window.chamberSlides.length;
      window.chamberGoTo(window.chamberCurrent);
    }, 1500);
  }

  console.log('O3 Clinic - Website loaded successfully');
});
