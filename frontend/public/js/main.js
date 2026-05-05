// QueuePro - Main JS

document.addEventListener('DOMContentLoaded', function () {

  // ── Sidebar Toggle (mobile) ──
  const hamburger = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }
  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
    });
  }

  // ── Auto-dismiss alerts ──
  document.querySelectorAll('.alert').forEach(alert => {
    setTimeout(() => {
      alert.style.transition = 'opacity 0.4s ease';
      alert.style.opacity = '0';
      setTimeout(() => alert.remove(), 400);
    }, 4500);

    const closeBtn = alert.querySelector('.alert-close');
    if (closeBtn) closeBtn.addEventListener('click', () => alert.remove());
  });

  // ── Role Pills (register page) ──
  document.querySelectorAll('.role-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.role-pill').forEach(p => p.classList.remove('selected'));
      pill.classList.add('selected');
      const radio = pill.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });

  // ── Modal handling ──
  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.getAttribute('data-modal');
      const modal = document.getElementById(modalId);
      if (modal) modal.classList.add('active');
    });
  });

  document.querySelectorAll('.modal-close, [data-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.modal-overlay').classList.remove('active');
    });
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('active');
    });
  });

  // ── Slot selection ──
  document.querySelectorAll('.slot-btn:not(.booked)').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      const input = document.getElementById('selectedSlot');
      if (input) input.value = btn.getAttribute('data-time');
    });
  });

  // ── Confirm dialogs ──
  document.querySelectorAll('[data-confirm]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const msg = btn.getAttribute('data-confirm');
      if (!confirm(msg)) e.preventDefault();
    });
  });

  // ── Queue status auto-refresh ──
  const queueStatusEl = document.getElementById('queueStatusRefresh');
  if (queueStatusEl) {
    const entryId = queueStatusEl.getAttribute('data-entry-id');
    const refreshQueue = () => {
      fetch(`/api/queue/status/${entryId}`)
        .then(r => r.json())
        .then(data => {
          if (data.success) {
            const posEl = document.getElementById('queuePosition');
            const waitEl = document.getElementById('waitTime');
            const statusEl = document.getElementById('queueStatusBadge');
            if (posEl && data.status === 'waiting') posEl.textContent = data.position;
            if (waitEl) waitEl.textContent = data.estimatedWait + ' min';
            if (statusEl) {
              statusEl.className = `badge badge-${data.status.replace('_', '-')}`;
              statusEl.textContent = data.status === 'in-service' ? '🟢 In Service' : data.status === 'waiting' ? '🟡 Waiting' : data.status;
            }
            if (data.status === 'completed' || data.status === 'cancelled') {
              document.getElementById('queueDoneMsg') && (document.getElementById('queueDoneMsg').style.display = 'block');
            }
          }
        })
        .catch(() => {});
    };
    setInterval(refreshQueue, 10000);
  }

  // ── Date min today ──
  document.querySelectorAll('input[type="date"]').forEach(input => {
    if (!input.value && !input.getAttribute('data-no-min')) {
      const today = new Date().toISOString().split('T')[0];
      input.setAttribute('min', today);
    }
  });

  // ── Service select → reload slots ──
  const serviceSelect = document.getElementById('serviceSelect');
  const dateInput = document.getElementById('bookingDate');
  if (serviceSelect && dateInput) {
    const reload = () => {
      const serviceId = serviceSelect.value;
      const date = dateInput.value;
      if (serviceId && date) {
        const url = new URL(window.location.href);
        url.searchParams.set('serviceId', serviceId);
        url.searchParams.set('date', date);
        window.location.href = url.toString();
      }
    };
    serviceSelect.addEventListener('change', reload);
    dateInput.addEventListener('change', reload);
  }

  // ── Form validation feedback ──
  document.querySelectorAll('form[data-validate]').forEach(form => {
    form.addEventListener('submit', (e) => {
      let valid = true;
      form.querySelectorAll('[required]').forEach(field => {
        if (!field.value.trim()) {
          field.classList.add('is-invalid');
          valid = false;
        } else {
          field.classList.remove('is-invalid');
        }
      });
      if (!valid) e.preventDefault();
    });
  });

});
