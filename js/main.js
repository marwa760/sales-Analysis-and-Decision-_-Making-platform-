/**
 * Main JS for MIG Corporation UI
 * Handles Sidebar toggle, Modals, etc.
 */

// Apply theme immediately to prevent flashing
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-theme');
}

document.addEventListener('DOMContentLoaded', () => {
    // Sidebar Toggle for Mobile
    const sidebar = document.querySelector('.sidebar');
    const mobileToggle = document.querySelector('.mobile-toggle');
    const contentOverlay = document.createElement('div');

    // Add overlay for mobile sidebar
    contentOverlay.className = 'sidebar-overlay';
    contentOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.5);
        z-index: 45;
        display: none;
        opacity: 0;
        transition: opacity 0.3s;
    `;
    document.body.appendChild(contentOverlay);

    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
            toggleOverlay();
        });
    }

    contentOverlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        toggleOverlay();
    });

    function toggleOverlay() {
        if (sidebar.classList.contains('open')) {
            contentOverlay.style.display = 'block';
            setTimeout(() => contentOverlay.style.opacity = '1', 10);
        } else {
            contentOverlay.style.opacity = '0';
            setTimeout(() => contentOverlay.style.display = 'none', 300);
        }
    }

    // Active Link Highlighting
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-item');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath) {
            link.classList.add('active');
        }
    });

    // Modal Logic (Generic)
    const modalTriggers = document.querySelectorAll('[data-modal-target]');
    const closeButtons = document.querySelectorAll('[data-modal-close]');

    modalTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const targetId = trigger.getAttribute('data-modal-target');
            const modal = document.getElementById(targetId);
            if (modal) {
                openModal(modal);
            }
        });
    });

    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            closeModal(modal);
        });
    });

    function openModal(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Close modal on outside click
    window.onclick = function (event) {
        if (event.target.classList.contains('modal')) {
            closeModal(event.target);
        }
    }
});
