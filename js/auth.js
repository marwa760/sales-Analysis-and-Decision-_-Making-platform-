// js/auth.js – LocalStorage-backed authentication manager (Restored)

const AuthManager = {
  SESSION_KEY: 'mig_session',
  USERS_KEY: 'mig_users',

  // Initialize with a default admin if none exists
  init() {
    if (!localStorage.getItem(this.USERS_KEY)) {
      const defaultUsers = [
        {
          id: 'admin_1',
          name: 'Admin User',
          email: 'admin@migcorp.com',
          password: 'admin123',
          role: 'admin',
          createdAt: new Date().toISOString()
        },
        {
          id: 'demo_1',
          name: 'Demo Account',
          email: 'demo@migcorp.com',
          password: 'demo',
          role: 'employee',
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem(this.USERS_KEY, JSON.stringify(defaultUsers));
    }
  },

  // ── Login ──
  login(emailOrUsername, password) {
    const users = JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]');
    const user = users.find(u => (u.email === emailOrUsername || u.name === emailOrUsername) && u.password === password);

    if (user) {
      const session = { id: user.id, name: user.name, email: user.email, role: user.role };
      sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
      return { success: true, user: session };
    }
    return { success: false, message: 'Invalid email or password.' };
  },

  // ── Logout ──
  logout() {
    sessionStorage.removeItem(this.SESSION_KEY);
    window.location.href = 'index.html';
  },

  // ── Session ──
  getCurrentUser() {
    const data = sessionStorage.getItem(this.SESSION_KEY);
    return data ? JSON.parse(data) : null;
  },
  isLoggedIn() { return this.getCurrentUser() !== null; },
  isAdmin() { const user = this.getCurrentUser(); return user && user.role === 'admin'; },

  // ── Guards ──
  requireAuth() { if (!this.isLoggedIn()) { window.location.href = 'index.html'; return false; } return true; },
  requireAdmin() { if (!this.requireAuth()) return false; if (!this.isAdmin()) { window.location.href = 'dashboard.html'; return false; } return true; },

  // ── User CRUD (admin only) ──
  createUser(name, email, password, role = 'employee') {
    if (!this.isAdmin()) return { success: false, message: 'Unauthorized.' };
    const users = JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]');
    if (users.find(u => u.email === email)) return { success: false, message: 'User already exists.' };

    const newUser = {
      id: 'usr_' + Date.now(),
      name,
      email,
      password,
      role,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    return { success: true, user: newUser };
  },

  updateUser(userId, updates) {
    if (!this.isAdmin()) return { success: false, message: 'Unauthorized.' };
    const users = JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]');
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) return { success: false, message: 'User not found.' };

    // Prevent duplicate emails
    if (updates.email && updates.email !== users[index].email) {
      if (users.find(u => u.email === updates.email)) return { success: false, message: 'Email already exists.' };
    }

    // Merge updates
    users[index] = { ...users[index], ...updates };
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));

    // If updating own session, update it
    const current = this.getCurrentUser();
    if (current && current.id === userId) {
      sessionStorage.setItem(this.SESSION_KEY, JSON.stringify({ id: users[index].id, name: users[index].name, email: users[index].email, role: users[index].role }));
    }

    return { success: true, user: users[index] };
  },

  async deleteUser(userId) {
    if (!this.isAdmin()) return { success: false, message: 'Unauthorized.' };
    const current = this.getCurrentUser();
    if (current && current.id === userId) return { success: false, message: 'You cannot delete your own account.' };

    let users = JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]');
    users = users.filter(u => u.id !== userId);
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    return { success: true };
  },

  getUsers() {
    return JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]');
  },

  // ── UI Helpers ──
  renderUserInTopbar() {
    const user = this.getCurrentUser();
    if (!user) return;
    const avatarEl = document.querySelector('.avatar');
    const nameEl = document.querySelector('.user-profile .text-sm, .user-profile span');
    if (avatarEl) avatarEl.textContent = user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    if (nameEl) nameEl.textContent = user.name;
  },
  renderAdminNavLink() {
    if (!this.isAdmin()) return;
    const nav = document.querySelector('.sidebar-nav');
    if (!nav) return;
    const divider = nav.querySelector('div[style*="margin-top"]');
    if (divider) {
      const link = document.createElement('a');
      link.href = 'admin.html';
      link.className = 'nav-item' + (window.location.pathname.includes('admin.html') ? ' active' : '');
      link.innerHTML = '<i class="fa-solid fa-user-shield"></i> Admin Panel';
      nav.insertBefore(link, divider);
    }
  },
  setupLogoutButton() {
    const logoutLinks = document.querySelectorAll('a[href="index.html"]');
    logoutLinks.forEach(link => link.addEventListener('click', e => {
      if (link.textContent.toLowerCase().includes('logout') || link.querySelector('.fa-right-from-bracket')) {
        e.preventDefault();
        this.logout();
      }
    }));
  },
  protectPage() { if (!this.requireAuth()) return false; this.renderUserInTopbar(); this.renderAdminNavLink(); this.setupLogoutButton(); return true; }
};

// Initialize default data
AuthManager.init();

// Export as default for any modules that might use it
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AuthManager;
} else if (typeof window !== 'undefined') {
  window.AuthManager = AuthManager;
}
