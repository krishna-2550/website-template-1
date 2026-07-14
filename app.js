/* ==========================================================================
   ApexDigital - Premium Digital Marketing Template Interactive Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // Inject fallback CSS styles for browsers lacking Scroll-Driven Animations support
  const injectFallbackCSS = () => {
    const styleEl = document.createElement('style');
    styleEl.textContent = `
      .reveal-js {
        opacity: 0;
        transform: translateY(40px);
        transition: opacity 0.7s cubic-bezier(0.25, 1, 0.5, 1), transform 0.7s cubic-bezier(0.25, 1, 0.5, 1);
      }
      .reveal-active {
        opacity: 1 !important;
        transform: translateY(0) !important;
      }
      .shrunk-js {
        height: var(--header-height-shrunk) !important;
        background-color: rgba(9, 10, 15, 0.92) !important;
        border-bottom: 1px solid var(--border-color) !important;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5) !important;
      }
    `;
    document.head.appendChild(styleEl);
  };
  injectFallbackCSS();

  /* ==========================================================================
     Mobile Navigation Toggle
     ========================================================================== */
  const navToggle = document.querySelector('.nav-toggle');
  const mainNav = document.getElementById('main-nav');
  const navLinks = document.querySelectorAll('.nav-link');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !isExpanded);
      mainNav.classList.toggle('expanded');
      
      // Prevent body scrolling when mobile menu is open
      document.body.style.overflow = isExpanded ? 'auto' : 'hidden';
    });

    // Close menu when clicking navigation links (smooth scrolling links)
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        mainNav.classList.remove('expanded');
        document.body.style.overflow = 'auto';
      });
    });
  }

  /* ==========================================================================
     Scroll Progress Indicator & Sticky Header Fallback
     ========================================================================== */
  const scrollProgress = document.querySelector('.scroll-progress');
  const mainHeader = document.getElementById('main-header');
  const hasScrollDrivenAnimationSupport = CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');

  const handleScroll = () => {
    // 1. Scroll Progress Bar
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) : 0;
    
    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${scrollPercent})`;
    }

    // 2. Sticky Header Fallback
    if (!hasScrollDrivenAnimationSupport && mainHeader) {
      if (scrollTop > 50) {
        mainHeader.classList.add('shrunk-js');
      } else {
        mainHeader.classList.remove('shrunk-js');
      }
    }
  };

  // Run scroll handler once to check initial load scroll position
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });

  /* ==========================================================================
     Scroll Reveal Fallback (IntersectionObserver)
     ========================================================================== */
  const hasViewTimelineSupport = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!hasViewTimelineSupport && !prefersReducedMotion) {
    const revealTargets = document.querySelectorAll('.service-card, .portfolio-card, .timeline-item');
    
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-active');
          // Once revealed, we don't need to observe it again
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -10% 0px', // Trigger slightly before element is 10% in view
      threshold: 0.05
    });

    revealTargets.forEach(target => {
      target.classList.add('reveal-js');
      revealObserver.observe(target);
    });
  }

  /* ==========================================================================
     Portfolio Grid Filter
     ========================================================================== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');
  const portfolioGrid = document.getElementById('portfolio-grid');

  if (filterBtns.length > 0 && portfolioCards.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Change active class on filter buttons
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        // Apply visual fade transition
        portfolioGrid.style.opacity = '0.3';
        portfolioGrid.style.transition = 'opacity 0.2s ease';

        setTimeout(() => {
          portfolioCards.forEach(card => {
            const category = card.getAttribute('data-category');
            if (filterValue === 'all' || category === filterValue) {
              card.classList.remove('hide');
              // Trigger IO check to see if elements reveal immediately when appearing
              if (!hasViewTimelineSupport && !prefersReducedMotion) {
                card.classList.add('reveal-active');
              }
            } else {
              card.classList.add('hide');
            }
          });
          portfolioGrid.style.opacity = '1';
        }, 200);
      });
    });
  }

  /* ==========================================================================
     Testimonials Carousel
     ========================================================================== */
  const slides = document.querySelectorAll('.testimonial-slide');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const dotContainer = document.getElementById('carousel-dots');
  let currentSlide = 0;
  let autoPlayTimer = null;

  if (slides.length > 0) {
    // Setup carousel dots dynamically
    const dots = document.querySelectorAll('.carousel-dots .dot');

    const updateCarousel = (index) => {
      slides.forEach((slide, i) => {
        if (i === index) {
          slide.classList.add('active');
          slide.setAttribute('aria-hidden', 'false');
        } else {
          slide.classList.remove('active');
          slide.setAttribute('aria-hidden', 'true');
        }
      });

      dots.forEach((dot, i) => {
        if (i === index) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
      currentSlide = index;
    };

    const nextSlide = () => {
      let index = currentSlide + 1;
      if (index >= slides.length) {
        index = 0;
      }
      updateCarousel(index);
    };

    const prevSlide = () => {
      let index = currentSlide - 1;
      if (index < 0) {
        index = slides.length - 1;
      }
      updateCarousel(index);
    };

    // Button event listeners
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        nextSlide();
        resetAutoplay();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prevSlide();
        resetAutoplay();
      });
    }

    // Dot event listeners
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        updateCarousel(index);
        resetAutoplay();
      });
    });

    // Autoplay logic
    const startAutoplay = () => {
      if (!prefersReducedMotion) {
        autoPlayTimer = setInterval(nextSlide, 7000);
      }
    };

    const resetAutoplay = () => {
      if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        startAutoplay();
      }
    };

    startAutoplay();
  }

  /* ==========================================================================
     Lead Form Validation & Submission
     ========================================================================== */
  const auditForm = document.getElementById('audit-form');
  const successDialog = document.getElementById('success-dialog');
  const submittedEmailSpan = document.getElementById('submitted-email');

  if (auditForm) {
    const inputs = auditForm.querySelectorAll('.form-input');
    
    // Remove error displays on input change
    inputs.forEach(input => {
      input.addEventListener('input', () => {
        const errorMsg = input.parentNode.querySelector('.error-msg');
        if (errorMsg && input.validity.valid) {
          errorMsg.style.display = 'none';
        }
      });
    });

    auditForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      let isFormValid = true;

      // Validate each element manually before submission
      inputs.forEach(input => {
        const errorMsg = input.parentNode.querySelector('.error-msg');
        
        if (input.hasAttribute('required')) {
          let fieldValid = true;
          
          if (input.tagName === 'SELECT') {
            fieldValid = input.value !== '';
          } else {
            fieldValid = input.value.trim() !== '';
          }

          if (input.type === 'email' && fieldValid) {
            // Basic regex verification
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            fieldValid = emailPattern.test(input.value.trim());
          }

          if (!fieldValid) {
            isFormValid = false;
            if (errorMsg) errorMsg.style.display = 'block';
            input.classList.add('invalid-style'); // force class state if browser support is laggy
          } else {
            if (errorMsg) errorMsg.style.display = 'none';
            input.classList.remove('invalid-style');
          }
        }
      });

      if (isFormValid) {
        const emailValue = document.getElementById('client-email').value;
        
        // Show success modal via native Dialog API
        if (successDialog && submittedEmailSpan) {
          submittedEmailSpan.textContent = emailValue;
          successDialog.showModal();
        }
        
        // Reset form
        auditForm.reset();
      }
    });
  }

  /* ==========================================================================
     Newsletter Form Validation
     ========================================================================== */
  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterEmail = document.getElementById('newsletter-email');
  const newsletterError = document.getElementById('newsletter-error');
  const newsletterSuccess = document.getElementById('newsletter-success');

  if (newsletterForm && newsletterEmail) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const emailValue = newsletterEmail.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
      if (!emailPattern.test(emailValue)) {
        if (newsletterError) newsletterError.style.display = 'block';
        if (newsletterSuccess) newsletterSuccess.style.display = 'none';
      } else {
        if (newsletterError) newsletterError.style.display = 'none';
        if (newsletterSuccess) newsletterSuccess.style.display = 'block';
        
        newsletterForm.reset();
        
        // Hide success message after 5 seconds
        setTimeout(() => {
          if (newsletterSuccess) newsletterSuccess.style.display = 'none';
        }, 5000);
      }
    });

    newsletterEmail.addEventListener('input', () => {
      if (newsletterError && newsletterEmail.validity.valid) {
        newsletterError.style.display = 'none';
      }
    });
  }
});
