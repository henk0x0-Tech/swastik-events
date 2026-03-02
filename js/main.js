/* ===== SWASTIK EVENTS - MAIN JAVASCRIPT ===== */

// ===== DOM READY =====
document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initThemeToggle();
    initScrollAnimations();
    initScrollTop();
    initMobileMenu();
    initCounterAnimation();
    if (document.getElementById('booking-form')) initBookingForm();
    if (document.getElementById('contact-form')) initContactForm();
    if (document.querySelector('.gallery-grid')) initGalleryFilters();
});

// ===== NAVBAR =====
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    });

    // Set active link
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });
}

// ===== THEME TOGGLE =====
function initThemeToggle() {
    const toggle = document.getElementById('theme-toggle');
    if (!toggle) return;

    const saved = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    updateThemeIcon(saved);

    toggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        updateThemeIcon(next);
    });
}

function updateThemeIcon(theme) {
    const toggle = document.getElementById('theme-toggle');
    if (!toggle) return;
    toggle.innerHTML = theme === 'dark' ? '☀️' : '🌙';
}

// ===== MOBILE MENU =====
function initMobileMenu() {
    const menuBtn = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (!menuBtn || !navLinks) return;

    menuBtn.addEventListener('click', () => {
        menuBtn.classList.toggle('active');
        navLinks.classList.toggle('active');
        document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            menuBtn.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
}

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-up');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.scroll-animate').forEach(el => observer.observe(el));
}

// ===== SCROLL TO TOP =====
function initScrollTop() {
    const btn = document.querySelector('.scroll-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 500);
    });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== COUNTER ANIMATION =====
function initCounterAnimation() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
}

function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 2000;
    const start = performance.now();

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(target * eased) + suffix;
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

// ===== GALLERY FILTERS =====
function initGalleryFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const items = document.querySelectorAll('.gallery-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.getAttribute('data-filter');

            items.forEach((item, index) => {
                const category = item.getAttribute('data-category');
                const show = filter === 'all' || category === filter;

                item.style.transition = 'all 0.4s ease';
                if (show) {
                    item.style.display = '';
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, index * 60);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => { item.style.display = 'none'; }, 400);
                }
            });
        });
    });
}

// ===== BOOKING FORM VALIDATION =====
function initBookingForm() {
    const form = document.getElementById('booking-form');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        let valid = true;

        // Clear previous errors
        form.querySelectorAll('.form-input, .form-select, .form-textarea').forEach(input => {
            input.classList.remove('error');
        });
        form.querySelectorAll('.form-error').forEach(err => err.style.display = 'none');

        // Validate required fields
        const name = form.querySelector('#name');
        const phone = form.querySelector('#phone');
        const eventType = form.querySelector('#event-type');
        const eventDate = form.querySelector('#event-date');
        const location = form.querySelector('#location');

        if (!name.value.trim()) { showError(name, 'Please enter your full name'); valid = false; }
        if (!phone.value.trim() || !/^[0-9]{10}$/.test(phone.value.trim())) { showError(phone, 'Please enter a valid 10-digit phone number'); valid = false; }
        if (!eventType.value) { showError(eventType, 'Please select an event type'); valid = false; }
        if (!eventDate.value) { showError(eventDate, 'Please select an event date'); valid = false; }
        if (!location.value.trim()) { showError(location, 'Please enter the event location'); valid = false; }

        if (valid) {
            // Build WhatsApp message
            const email = form.querySelector('#email');
            const guests = form.querySelector('#guests');
            const budget = form.querySelector('#budget');
            const message = form.querySelector('#message');

            let waMsg = `🎉 *New Booking Request — Swastik Events*%0A%0A`;
            waMsg += `👤 *Name:* ${name.value.trim()}%0A`;
            waMsg += `📞 *Phone:* ${phone.value.trim()}%0A`;
            if (email && email.value.trim()) waMsg += `📧 *Email:* ${email.value.trim()}%0A`;
            waMsg += `🎊 *Event Type:* ${eventType.options[eventType.selectedIndex].text}%0A`;
            waMsg += `📅 *Event Date:* ${eventDate.value}%0A`;
            waMsg += `📍 *Location:* ${location.value.trim()}%0A`;
            if (guests && guests.value) waMsg += `👥 *Guests:* ${guests.value}%0A`;
            if (budget && budget.value) waMsg += `💰 *Budget:* ${budget.options[budget.selectedIndex].text}%0A`;
            if (message && message.value.trim()) waMsg += `%0A💬 *Message:*%0A${encodeURIComponent(message.value.trim())}%0A`;
            waMsg += `%0A_Sent from Swastik Events Website_`;

            window.open(`https://wa.me/918971976314?text=${waMsg}`, '_blank');
            showSuccessModal('booking');
            form.reset();
        }
    });
}

function showError(input, message) {
    input.classList.add('error');
    const errorEl = input.nextElementSibling;
    if (errorEl && errorEl.classList.contains('form-error')) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
    }
}

function showSuccessModal(type) {
    const isBooking = type === 'booking';
    const title = isBooking ? 'Booking Sent via WhatsApp!' : 'Message Sent via WhatsApp!';
    const desc = isBooking
        ? 'Your booking details have been sent to our WhatsApp. Our team will respond shortly!'
        : 'Your message has been sent to our WhatsApp. We\'ll get back to you soon!';
    const modal = document.createElement('div');
    modal.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,0.6);display:flex;align-items:center;
    justify-content:center;z-index:10000;animation:fadeInUp 0.3s ease;
  `;
    modal.innerHTML = `
    <div style="background:var(--bg-card);border-radius:var(--radius);padding:48px;text-align:center;max-width:420px;margin:20px;">
      <div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#25D366,#128C7E);display:flex;align-items:center;justify-content:center;margin:0 auto 24px;font-size:2.5rem;color:#fff;"><i class="fab fa-whatsapp"></i></div>
      <h3 style="font-family:var(--font-heading);font-size:1.5rem;margin-bottom:12px;color:var(--text);">${title}</h3>
      <p style="color:var(--text-secondary);margin-bottom:28px;line-height:1.7;">${desc}</p>
      <button onclick="this.closest('div[style]').remove()" class="btn btn-primary">Got It!</button>
    </div>
  `;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
}

// ===== CONTACT FORM — WHATSAPP =====
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = form.querySelector('#contact-name');
        const email = form.querySelector('#contact-email');
        const phone = form.querySelector('#contact-phone');
        const subject = form.querySelector('#contact-subject');
        const message = form.querySelector('#contact-message');

        // Basic validation
        if (!name || !name.value.trim()) { alert('Please enter your name.'); return; }
        if (!message || !message.value.trim()) { alert('Please enter your message.'); return; }

        let waMsg = `📩 *New Contact Message — Swastik Events*%0A%0A`;
        waMsg += `👤 *Name:* ${name.value.trim()}%0A`;
        if (email && email.value.trim()) waMsg += `📧 *Email:* ${email.value.trim()}%0A`;
        if (phone && phone.value.trim()) waMsg += `📞 *Phone:* ${phone.value.trim()}%0A`;
        if (subject && subject.value.trim()) waMsg += `📌 *Subject:* ${subject.value.trim()}%0A`;
        waMsg += `%0A💬 *Message:*%0A${encodeURIComponent(message.value.trim())}%0A`;
        waMsg += `%0A_Sent from Swastik Events Website_`;

        window.open(`https://wa.me/918971976314?text=${waMsg}`, '_blank');
        showSuccessModal('contact');
        form.reset();
    });
}

// ===== SEARCH FUNCTIONALITY =====
function initSearch() {
    const searchInput = document.getElementById('event-search');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        document.querySelectorAll('.card, .gallery-item').forEach(item => {
            const text = item.textContent.toLowerCase();
            item.style.display = text.includes(query) ? '' : 'none';
        });
    });
}
