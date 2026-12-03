window.Aethermind = window.Aethermind || {};

(function () {
  const { Icons, Store, Screens, Components } = window.Aethermind;
  const root = document.getElementById('app');

  function renderTopBar() {
    const { state } = Store;
    const screen = state.route.screen;
    const isCoursesActive = screen === 'courses' || screen === 'courseView';
    const isProfileActive = screen === 'profile';

    const notifPopover = state.notificationsOpen ? `
      <div class="notif-popover">
        <div class="notif-header">
          <strong style="font-size:0.9rem;">Adaptive Alerts</strong>
          <span class="badge badge-accent">${state.notifications.length} active</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          ${state.notifications.map((n) => `
            <div class="notif-item" ${n.targetCourseId ? `data-action="open-course" data-course-id="${n.targetCourseId}"` : ''}>
              <div class="notif-icon" style="background:${n.type === 'urgent' ? 'var(--baby-pink)' : n.type === 'coach' ? 'var(--accent-soft)' : 'var(--success-bg)'};color:${n.type === 'urgent' ? 'var(--on-baby-pink)' : 'var(--accent-primary)'};">
                ${n.type === 'urgent' ? Icons.alertCircle(16) : n.type === 'coach' ? Icons.sparkles(16) : Icons.flame(16)}
              </div>
              <div style="flex:1;">
                <div style="font-size:0.82rem;font-weight:600;color:var(--text-primary);">${n.title}</div>
                <div style="font-size:0.76rem;color:var(--text-secondary);margin-top:2px;line-height:1.4;">${n.body}</div>
                <div style="font-size:0.7rem;color:var(--text-muted);margin-top:3px;">${n.time}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    return `
      <header class="topbar">
        <div class="topbar-inner">
          <button class="brand" data-action="nav" data-screen="dashboard">
            <span class="brand-mark">${Icons.logo(19)}</span>
            <span class="brand-name">Argus</span>
          </button>

          <nav class="nav-links" aria-label="Primary Navigation">
            <button class="nav-link ${screen === 'dashboard' ? 'active' : ''}" data-action="nav" data-screen="dashboard">
              Dashboard
            </button>
            <button class="nav-link ${isCoursesActive ? 'active' : ''}" data-action="nav" data-screen="courses">
              My Courses
            </button>
            <button class="nav-link ${isProfileActive ? 'active' : ''}" data-action="nav" data-screen="profile">
              Profile
            </button>
          </nav>

          <div class="topbar-right">
            ${screen === 'dashboard' ? `
              <button type="button" class="view-toggle-btn" data-action="toggle-view-mode">
                <span style="color:var(--accent-primary);display:inline-flex;">${Icons.swap(14)}</span>
                <span>${state.dashboardViewMode === 'cards' ? 'Switch to Focus View' : 'Switch to Card View'}</span>
              </button>
            ` : ''}

            <button class="icon-btn" aria-label="Notifications" data-action="toggle-notifications">
              ${Icons.bell(18)}
              <span class="notif-dot"></span>
            </button>

            <button class="profile-btn ${isProfileActive ? 'active-profile' : ''}" data-action="nav" data-screen="profile" aria-label="Open Student Profile">
              <img src="${state.student.avatarUrl}" alt="${state.student.name}" class="avatar-img"
                onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" />
              <span class="avatar-img" style="display:none;">${state.student.initials}</span>
              <span class="profile-btn-name">${state.student.name}</span>
            </button>

            ${notifPopover}
          </div>
        </div>

        <!-- Mobile Nav Strip -->
        <nav class="mobile-nav-strip" aria-label="Mobile Navigation">
          <button class="nav-link ${screen === 'dashboard' ? 'active' : ''}" style="padding:6px 12px;font-size:0.8rem;" data-action="nav" data-screen="dashboard">Dashboard</button>
          <button class="nav-link ${isCoursesActive ? 'active' : ''}" style="padding:6px 12px;font-size:0.8rem;" data-action="nav" data-screen="courses">My Courses</button>
          <button class="nav-link ${isProfileActive ? 'active' : ''}" style="padding:6px 12px;font-size:0.8rem;" data-action="nav" data-screen="profile">Profile</button>
        </nav>
      </header>
    `;
  }

  function renderCurrentScreen() {
    const { screen, courseId, moduleId } = Store.state.route;
    switch (screen) {
      case 'dashboard':
        return Screens.Dashboard.render();
      case 'courses':
        return Screens.Courses.render();
      case 'courseView':
        return Screens.CourseView.render(courseId);
      case 'moduleLearning':
        return Screens.ModuleLearning.render(moduleId);
      case 'evaluation':
        return Screens.Evaluation.render(moduleId);
      case 'results':
        return Screens.Results.render();
      case 'profile':
        return Screens.Profile.render();
      default:
        return Screens.Dashboard.render();
    }
  }

  function renderWelcomeNotice() {
    if (!Store.state.welcomeNoticeOpen) return '';
    return `
      <div class="modal-backdrop" data-action="dismiss-welcome">
        <div class="modal-card" style="max-width:490px;padding:26px;gap:16px;background:var(--bg-surface);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <span class="badge badge-accent">${Icons.sparkles(13)} Interactive Frontend Prototype</span>
            <button type="button" class="icon-btn" style="width:32px;height:32px;" aria-label="Close notice" data-action="dismiss-welcome">${Icons.x(15)}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <h2 style="font-size:1.35rem;font-weight:600;">Welcome to Argus</h2>
            <p style="font-size:0.92rem;color:var(--text-secondary);line-height:1.55;">
              All courses, modules, mastery scores, and analytics shown here use <strong style="color:var(--text-primary);">hardcoded sample data</strong> to demonstrate the complete student experience.
            </p>
            <p style="font-size:0.88rem;color:var(--text-secondary);line-height:1.5;">
              You can explore freely — <strong style="color:var(--accent-primary);">everything is clickable and interactive</strong> (course cards, timeline steps, pin/skip, learning patterns, Argus tutor chat, evaluations, profile CS graph, and resource uploads).
            </p>
          </div>
          <div style="display:flex;justify-content:flex-end;padding-top:6px;">
            <button type="button" class="btn btn-primary" data-action="dismiss-welcome">
              Got it, Explore Prototype ${Icons.arrowRight(15)}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderApp() {
    const { state } = Store;
    const showFab = ['dashboard', 'courses', 'courseView'].includes(state.route.screen) && !state.uploadModalOpen && !state.welcomeNoticeOpen;

    root.innerHTML = `
      <div class="app-shell">
        ${renderTopBar()}
        <main class="main-content">
          ${renderCurrentScreen()}
        </main>
        ${showFab ? `
          <button class="fab-add" data-action="open-upload" aria-label="Add Course Resource">
            ${Icons.plus(18)}
            <span>Add Resource</span>
          </button>
        ` : ''}
        ${Components.UploadModal.render()}
        ${renderWelcomeNotice()}
        ${state.toastMessage ? `
          <div class="toast" role="status">
            ${Icons.checkCircle(16)}
            <span>${state.toastMessage}</span>
          </div>
        ` : ''}
      </div>
    `;
  }

  // Global Event Delegation
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) {
      if (Store.state.notificationsOpen && !e.target.closest('.topbar-right')) {
        Store.state.notificationsOpen = false;
        Store.notify();
      }
      return;
    }

    const action = target.dataset.action;

    if (
      (action === 'close-upload' && target.classList.contains('modal-backdrop') && e.target !== target) ||
      (action === 'dismiss-welcome' && target.classList.contains('modal-backdrop') && e.target !== target)
    ) {
      return;
    }

    if (action === 'dismiss-welcome') {
      Store.dismissWelcomeNotice();
    } else if (action === 'nav') {
      Store.navigate(target.dataset.screen);
    } else if (action === 'back') {
      Store.goBack('dashboard');
    } else if (action === 'open-course') {
      Store.navigate('courseView', { courseId: target.dataset.courseId });
    } else if (action === 'open-module') {
      Store.navigate('moduleLearning', { moduleId: target.dataset.moduleId });
    } else if (action === 'start-evaluation') {
      Store.navigate('evaluation', { moduleId: target.dataset.moduleId });
    } else if (action === 'toggle-view-mode') {
      Store.toggleDashboardViewMode();
    } else if (action === 'toggle-pathway-all') {
      Store.togglePathwayShowAll();
    } else if (action === 'pin-module') {
      Store.togglePinModule(target.dataset.moduleId);
    } else if (action === 'skip-module') {
      Store.toggleSkipModule(target.dataset.moduleId);
    } else if (action === 'toggle-notifications') {
      Store.toggleNotifications();
    } else if (action === 'open-upload') {
      Store.openUploadModal(target.dataset.courseId || null);
    } else if (action === 'mark-understood') {
      Store.markSectionUnderstood(target.dataset.moduleId, target.dataset.section);
    } else if (action === 'save-concept') {
      Store.toggleSaveConcept(target.dataset.title, target.dataset.courseCode, target.dataset.moduleId);
    } else if (action === 'select-graph-node') {
      Screens.Profile.selectGraphNode(target.dataset.moduleId);
    } else if (action === 'clear-graph-node') {
      Screens.Profile.clearGraphNode();
    } else if (action.startsWith('eval-') && action !== 'eval-input' || action === 'report-error') {
      Screens.Evaluation.handleAction(action, target);
    } else if (
      ['toggle-alt-explain', 'another-example', 'reveal-micro-step', 'kc-select', 'toggle-hint', 'toggle-solution', 'set-learning-preset', 'clear-ai-chat', 'ai-prompt'].includes(action)
    ) {
      Screens.ModuleLearning.handleAction(action, target);
    } else if (
      action.startsWith('upload-') || ['attach-sample', 'remove-upload-file', 'start-upload-process', 'toggle-gen-mod', 'accept-upload-modules', 'close-upload'].includes(action)
    ) {
      Components.UploadModal.handleAction(action, target);
    }
  });

  document.addEventListener('input', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    if (action === 'eval-input') {
      Screens.Evaluation.handleInput(target.dataset.qid, target.value);
    } else if (action.startsWith('upload-') || action === 'edit-gen-title') {
      Components.UploadModal.handleInputChange(action, target);
    }
  });

  document.addEventListener('change', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    if (action === 'pref-change') {
      Store.updatePreference(target.dataset.pref, target.value);
    } else if (['upload-course-select', 'upload-type-select', 'upload-file-input'].includes(action)) {
      Components.UploadModal.handleInputChange(action, target);
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-action="ai-ask-form"]');
    if (!form) return;
    e.preventDefault();
    const input = form.querySelector('input[name="question"]');
    if (input && input.value.trim()) {
      Screens.ModuleLearning.handleAskSubmit(input.value.trim());
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (Store.state.welcomeNoticeOpen) Store.dismissWelcomeNotice();
      else if (Store.state.uploadModalOpen) Store.closeUploadModal();
    }
  });

  Store.subscribe(renderApp);
  renderApp();
})();
