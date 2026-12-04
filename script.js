// ==================== BUILDORA TECH MASTER SCRIPT ====================

// ==================== ELEMENTS ====================
const preloader = document.querySelector('.preloader');
const preloaderImg = document.querySelector('.preloader__img');
const curtain = document.querySelector('.black-curtain_transition');
const cursorCircle = document.querySelector('.cursor__circle');
const cursorImg = document.querySelector('.cursor__img');

// ==================== PRELOADER & ROUTE CURTAIN LIFECYCLE ====================
const wasNavigating = sessionStorage.getItem('bazil_navigating') === 'true';
sessionStorage.removeItem('bazil_navigating');

if (wasNavigating) {
  if (preloader) preloader.classList.add('hidden');
  if (curtain) {
    curtain.style.display = 'block';
    curtain.classList.remove('enter');
    curtain.classList.add('exit');
    setTimeout(() => {
      curtain.classList.remove('exit');
      curtain.style.display = 'none';
    }, 750);
  }
} else {
  if (preloader) {
    setTimeout(() => {
      if (preloaderImg) preloaderImg.classList.add('exit');
    }, 600);

    setTimeout(() => {
      preloader.classList.add('open');
    }, 700);

    setTimeout(() => {
      preloader.classList.add('hidden');
    }, 1500);
  }
}

// Browser Back / Forward Navigation Cache Handling
window.addEventListener('pageshow', (event) => {
  const isBackForward = event.persisted || (window.performance && window.performance.navigation && window.performance.navigation.type === 2);
  if (isBackForward) {
    if (preloader) preloader.classList.add('hidden');
    if (curtain) {
      curtain.classList.remove('enter');
      curtain.classList.add('exit');
      setTimeout(() => {
        curtain.classList.remove('exit');
        curtain.style.display = 'none';
      }, 750);
    }
    // Ensure document is not scroll locked
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }
});

// ==================== CUSTOM CURSOR ====================
if (cursorCircle) {
  document.addEventListener('mousemove', (e) => {
    cursorCircle.style.left = `${e.clientX}px`;
    cursorCircle.style.top = `${e.clientY}px`;
  });
}

// ==================== ROUTE TRANSITIONS ====================
document.querySelectorAll('a[href^="/"]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const href = link.getAttribute('href');
    if (!href || href === '#' || href.startsWith('mailto:') || href.startsWith('tel:')) return;

    // Check if target is same page hash or same URL
    const targetUrl = new URL(link.href, location.origin);
    if (targetUrl.pathname === location.pathname && targetUrl.search === location.search) return;

    event.preventDefault();
    sessionStorage.setItem('bazil_navigating', 'true');

    if (curtain) {
      curtain.style.display = 'block';
      curtain.classList.remove('exit');
      curtain.classList.add('enter');
      setTimeout(() => {
        location.href = link.href;
      }, 700);
    } else {
      location.href = link.href;
    }
  });
});

// ==================== QUESTIONNAIRE FORM MODAL ====================
(function initQuestionnaireModal() {
  const formContainers = document.querySelectorAll('.form__container');
  if (formContainers.length === 0) return;

  const triggerSelectors = [
    '.open-form-cta',
    'a[href="#"][class*="cta"]',
    '.cta.is--ghost:not([href^="http"]):not([href^="mailto"])',
    '.cta.is--p-less',
    '.cta.is--reverse:not([href^="http"]):not([href^="mailto"])'
  ];

  function openModal() {
    formContainers.forEach(container => {
      container.classList.add('is-active');
      container.style.display = 'flex';
      const form = container.querySelector('form');
      if (form) {
        form.reset();
        // Set first step active
        const steps = container.querySelectorAll('.q');
        steps.forEach((q, i) => q.classList.toggle('is-active', i === 0));
        const progressFill = container.querySelector('#form-progress-fill');
        if (progressFill) progressFill.style.width = '20%';
        const done = container.querySelector('.w-form-done');
        if (done) done.style.display = 'none';
        const fail = container.querySelector('.w-form-fail');
        if (fail) fail.style.display = 'none';
        const unconf = container.querySelector('.w-form-unconfigured');
        if (unconf) unconf.style.display = 'none';
        form.style.display = 'block';
      }
    });
    if (window.lenis && typeof window.lenis.stop === 'function') {
      window.lenis.stop();
    }
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  }

  function closeModal() {
    formContainers.forEach(container => {
      container.classList.remove('is-active');
      container.style.display = 'none';
    });
    if (window.lenis && typeof window.lenis.start === 'function') {
      window.lenis.start();
    }
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }

  // Bind trigger buttons directly
  document.querySelectorAll(triggerSelectors.join(', ')).forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openModal();
    });
  });

  // Global document click delegation for dynamically added or nested triggers
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.open-form-cta, [data-open-form]');
    if (trigger) {
      e.preventDefault();
      e.stopPropagation();
      openModal();
    }
  });

  // ESC key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });

  // Modal interactions
  formContainers.forEach(container => {
    // Close button (all close buttons inside container)
    container.querySelectorAll('.close-button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal();
      });
    });

    // Backdrop click
    container.addEventListener('click', (e) => {
      if (e.target === container || e.target.classList.contains('close-form-div')) {
        closeModal();
      }
    });

    // Stepper logic
    const steps = [
      container.querySelector('.q.is-1'),
      container.querySelector('.q.is-22, .q.is-2'),
      container.querySelector('.q.is-3'),
      container.querySelector('.q.is-44, .q.is-4'),
      container.querySelector('.q.is-55, .q.is-5')
    ].filter(Boolean);

    function showStep(idx) {
      steps.forEach((step, i) => {
        step.classList.toggle('is-active', i === idx);
      });
      const progressFill = container.querySelector('#form-progress-fill');
      if (progressFill && steps.length > 0) {
        const pct = Math.round(((idx + 1) / steps.length) * 100);
        progressFill.style.width = pct + '%';
      }
    }

    steps.forEach((step, idx) => {
      // Radio options click advances step
      const radioLabels = step.querySelectorAll('.radio__button.w-radio');
      radioLabels.forEach(label => {
        label.addEventListener('click', () => {
          radioLabels.forEach(l => l.classList.remove('is-selected'));
          label.classList.add('is-selected');
          const input = label.querySelector('input[type="radio"]');
          if (input) input.checked = true;

          // If step has next step, advance after short feedback
          if (idx < steps.length - 1) {
            setTimeout(() => {
              showStep(idx + 1);
            }, 200);
          }
        });
      });

      // Next/Continue button for text field steps (e.g. step 3 Project Budget)
      const nextBtn = step.querySelector('.btn-next-step, .next-step-btn');
      if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
          e.preventDefault();
          if (idx < steps.length - 1) {
            showStep(idx + 1);
          }
        });
      }

      // Enter key in text input advances step (except in textarea)
      const stepInputs = step.querySelectorAll('input[type="text"]');
      stepInputs.forEach(inp => {
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (idx < steps.length - 1) {
              showStep(idx + 1);
            }
          }
        });
      });

      // Back buttons
      const backBtn = step.querySelector('.back-button');
      if (backBtn && idx > 0) {
        backBtn.addEventListener('click', (e) => {
          e.preventDefault();
          showStep(idx - 1);
        });
      }
    });

    // Form submit handling
    const form = container.querySelector('form');
    const doneBox = container.querySelector('.w-form-done');
    const failBox = container.querySelector('.w-form-fail');

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const rawAction = form.getAttribute('action');
        const hasActionUrl = rawAction && rawAction !== '#' && !rawAction.startsWith('javascript:') && (rawAction.startsWith('http://') || rawAction.startsWith('https://') || rawAction.startsWith('/api/'));
        const endpoint = window.BUILDORA_FORM_ENDPOINT || (hasActionUrl ? rawAction : '/api/send-enquiry');

        // Collect all form values
        const need = form.querySelector('input[name="Need"]:checked')?.value || 'Not specified';
        const deadline = form.querySelector('input[name="Deadline"]:checked')?.value || 'Not specified';
        const budget = form.querySelector('#Project-Budget')?.value || 'Not specified';
        const source = form.querySelector('input[name="Source"]:checked')?.value || 'Not specified';
        const name = form.querySelector('#Full-Name')?.value.trim() || '';
        const company = form.querySelector('#Company-Name')?.value.trim() || '';
        const email = form.querySelector('#Email-Address')?.value.trim() || '';
        const phone = form.querySelector('#Phone-Number')?.value.trim() || '';
        const message = form.querySelector('#Project-Message')?.value.trim() || '';

        const submitBtn = form.querySelector('input[type="submit"]');
        const origVal = submitBtn ? submitBtn.value : 'Send';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.value = 'Sending...';
        }

        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              name,
              company: company || 'N/A',
              email,
              phone: phone || 'N/A',
              need,
              deadline,
              budget,
              source,
              message,
              subject: `[Buildora Project Enquiry] ${name || 'New Client'} (${need})`
            })
          });

          const result = await response.json().catch(() => ({}));
          if (response.ok && result.success) {
            form.style.display = 'none';
            if (failBox) failBox.style.display = 'none';
            if (doneBox) {
              doneBox.style.display = 'block';
              const doneClose = doneBox.querySelector('.close-button');
              if (doneClose) doneClose.addEventListener('click', (ev) => { ev.preventDefault(); closeModal(); });
            }
          } else {
            throw new Error(result.message || `Submission failed with status: ${response.status}`);
          }
        } catch (err) {
          form.style.display = 'none';
          if (doneBox) doneBox.style.display = 'none';
          if (failBox) {
            failBox.style.display = 'block';
            const detail = (err && err.message) ? `<p style="margin:0 0 0.5rem;">${err.message}</p>` : '';
            failBox.innerHTML = `
              <div class="error__txt">
                ${detail}
                Please contact us directly at:
                <a href="mailto:tech.buildoraa@gmail.com?subject=Project%20Enquiry%20-%20Buildora%20Tech" class="error__txt" style="text-decoration: underline; font-weight: bold; margin-left: 4px;">tech.buildoraa@gmail.com</a>
              </div>
            `;
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.value = origVal;
          }
        }
      });
    }
  });
})();
