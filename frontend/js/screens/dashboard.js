window.Aethermind = window.Aethermind || {};
window.Aethermind.Screens = window.Aethermind.Screens || {};

window.Aethermind.Screens.Dashboard = (function () {
  const { Icons, Store, SeedData } = window.Aethermind;

  function render() {
    const { state } = Store;
    const pathway = Store.getUnifiedPathway();
    const currentMod = pathway.active[0] || Store.getModuleById(state.currentModuleId);
    const urgentCourse = [...state.courses].sort((a, b) => a.daysUntilExam - b.daysUntilExam)[0];
    const urgentStats = Store.getCourseStats(urgentCourse.id);

    const activeItems = pathway.active;
    const completedLatest = pathway.completed[0];
    const timelineSlice = state.pathwayShowAll
      ? pathway.all
      : [...activeItems.slice(0, 3), ...(completedLatest ? [completedLatest] : [])];

    // Bold Color-Blocked Header Course Cards
    const courseCardsHtml = state.courses.map((course) => {
      const stats = Store.getCourseStats(course.id);
      const isUrgent = course.daysUntilExam <= 7;
      return `
        <button class="course-card" style="--course-color:${course.color};" data-action="open-course" data-course-id="${course.id}">
          <div class="course-card-banner">
            <div class="course-card-banner-top">
              <span class="course-banner-code">${course.code}</span>
              <span class="course-banner-exam ${isUrgent ? 'urgent' : ''} tabular-nums">${course.nextExamShort} · ${course.daysUntilExam}d</span>
            </div>
            <h3 style="font-size:1.18rem;font-weight:600;color:#FFFFFF;">${course.name}</h3>
          </div>

          <div class="course-card-body">
            <div style="display:flex;justify-content:space-between;align-items:baseline;font-size:0.8rem;">
              <span class="tabular-nums" style="color:var(--text-secondary);">${stats.completedModules} of ${stats.totalModules} modules</span>
              <strong class="tabular-nums" style="color:${course.color};">${stats.mastery}% mastery</strong>
            </div>

            <div style="display:flex;flex-direction:column;gap:5px;">
              <div class="progress-track">
                <div class="progress-fill" style="width:${stats.progress}%;background:${course.color};"></div>
              </div>
              <span class="tabular-nums" style="font-size:0.74rem;color:var(--text-muted);">${stats.progress}% completed</span>
            </div>
          </div>
        </button>
      `;
    }).join('');

    const focusBannerHtml = `
      <section class="course-focus-banner">
        <div style="background:${urgentCourse.color};color:#fff;padding:16px 26px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="course-banner-code">${urgentCourse.code}</span>
            <h2 style="font-size:1.25rem;font-weight:600;color:#fff;">${urgentCourse.name}: ${urgentCourse.subtitle}</h2>
          </div>
          <span class="course-banner-exam urgent">Upcoming Exam: ${urgentCourse.nextExamShort} (${urgentCourse.daysUntilExam}d left)</span>
        </div>

        <div style="padding:20px 26px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;">
          <p style="font-size:0.88rem;color:var(--text-secondary);max-width:560px;">
            Your highest-urgency course this week. ${urgentStats.completedModules} of ${urgentStats.totalModules} modules completed · ${urgentStats.mastery}% mastery.
          </p>
          <div style="display:flex;align-items:center;gap:16px;flex:1;min-width:260px;max-width:400px;">
            <div style="flex:1;">
              <div style="display:flex;justify-content:space-between;font-size:0.76rem;font-weight:600;margin-bottom:5px;">
                <span class="tabular-nums">${urgentStats.progress}% progress</span>
                <span class="tabular-nums" style="color:${urgentCourse.color};">${urgentStats.mastery}% mastery</span>
              </div>
              <div class="progress-track lg">
                <div class="progress-fill" style="width:${urgentStats.progress}%;background:${urgentCourse.color};"></div>
              </div>
            </div>
            <button class="btn btn-primary" data-action="open-course" data-course-id="${urgentCourse.id}">
              Open ${Icons.arrowRight(15)}
            </button>
          </div>
        </div>
      </section>
    `;

    // Clean Flat 2D Module Cards (No side borders, no clutter)
    const timelineCardsHtml = timelineSlice.map((mod, idx) => {
      const course = Store.getCourseById(mod.courseId);
      const isCompleted = mod.status === 'completed';
      const isSkipped = state.skippedModuleIds.includes(mod.id);
      const isPinned = state.pinnedModuleIds.includes(mod.id);
      const isCurrent = !isCompleted && !isSkipped && mod.id === currentMod.id;
      const isRevision = !isCompleted && !isSkipped && !isCurrent && (mod.status === 'revision_needed' || idx === 1);

      let cardCls = 'pathway-card';
      let statusPill = `<span class="badge badge-neutral">${idx + 1} · Up Next</span>`;
      if (isCurrent) {
        cardCls += ' current';
        statusPill = `<span class="badge badge-primary-solid">${isPinned ? 'Pinned · ' : ''}${idx + 1} · Current</span>`;
      } else if (isCompleted) {
        cardCls += ' completed';
        statusPill = `<span class="badge badge-success">Completed</span>`;
      } else if (isSkipped) {
        statusPill = `<span class="badge badge-neutral">Snoozed</span>`;
      } else if (isRevision) {
        cardCls += ' revision';
        statusPill = `<span class="badge badge-pink">${idx + 1} · Revision</span>`;
      }

      const actionText = isCurrent ? 'Continue' : isCompleted ? 'Results' : isRevision ? 'Start' : 'Preview';
      const actionTarget = isCompleted && Store.state.lastEvaluationResult && Store.state.lastEvaluationResult.moduleId === mod.id
        ? `data-action="nav" data-screen="results"`
        : `data-action="open-module" data-module-id="${mod.id}"`;

      return `
        <article class="${cardCls}" data-action="open-module" data-module-id="${mod.id}">
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              ${statusPill}
              <span class="mono" style="font-size:0.72rem;font-weight:600;color:${course.color};">${course.code}</span>
            </div>
            <h3 style="font-size:1rem;font-weight:600;line-height:1.35;">${mod.title}</h3>
            <p style="font-size:0.78rem;color:var(--text-secondary);line-height:1.45;">
              ${mod.adaptiveReason || mod.description}
            </p>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            ${!isCompleted ? `
              <div class="pin-skip-row">
                <button type="button" class="micro-btn ${isPinned ? 'pinned' : ''}" data-action="pin-module" data-module-id="${mod.id}" title="Pin to top">
                  ${Icons.pin(11)} ${isPinned ? 'Pinned' : 'Pin'}
                </button>
                <button type="button" class="micro-btn" data-action="skip-module" data-module-id="${mod.id}" title="${isSkipped ? 'Restore' : 'Skip'}">
                  ${isSkipped ? 'Restore' : 'Skip'}
                </button>
              </div>
            ` : ''}

            <div class="pathway-card-footer">
              <span class="tabular-nums" style="font-size:0.75rem;font-weight:600;color:${isCompleted ? 'var(--success)' : 'var(--text-secondary)'};">
                ${isCompleted ? `Done · ${mod.mastery}%` : `${mod.estimatedMinutes} min`}
              </span>
              <span style="display:inline-flex;align-items:center;gap:4px;font-size:0.8rem;font-weight:600;color:${isCurrent || isRevision ? 'var(--accent-primary)' : 'var(--text-secondary)'};" ${actionTarget}>
                ${actionText} ${(isCurrent || isRevision) ? Icons.arrowRight(14) : ''}
              </span>
            </div>
          </div>
        </article>
      `;
    }).join('');

    return `
      <!-- Welcome Row -->
      <section class="dash-welcome">
        <div>
          <div class="dash-date">${SeedData.CURRENT_DATE_LABEL}</div>
          <h1 class="dash-greeting">Good morning, ${state.student.name}</h1>
        </div>
        <div class="streak-pill tabular-nums">
          ${Icons.flame(17)}
          <span>${state.student.streakDays}-day streak · Exam in ${urgentCourse.daysUntilExam} days</span>
        </div>
      </section>

      <!-- Section A: Your Courses (Bold Color-Blocked Header Cards) -->
      ${state.dashboardViewMode === 'focus' ? focusBannerHtml : `
        <section aria-labelledby="course-overview-heading" style="display:flex;flex-direction:column;gap:14px;">
          <div class="section-head">
            <h2 id="course-overview-heading" class="section-title">Your Courses</h2>
            <button class="btn btn-ghost btn-sm" style="color:var(--accent-primary);" data-action="nav" data-screen="courses">
              View all ${Icons.arrowRight(15)}
            </button>
          </div>
          <div class="courses-grid">
            ${courseCardsHtml}
          </div>
        </section>
      `}

      <!-- Section B: Today's Study Timeline (Flat 2D Module Cards) -->
      <section aria-labelledby="pathway-heading" style="display:flex;flex-direction:column;gap:16px;">
        <div class="section-head">
          <div style="display:flex;flex-direction:column;gap:4px;">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <h2 id="pathway-heading" class="section-title">Today's Study Timeline</h2>
              <span class="badge badge-accent">${Icons.sparkles(13)} Sorted by Argus</span>
            </div>
            <p class="section-sub">
              Cross-course sequence ordered by exam proximity, mastery gaps, and teacher sheet weight.
            </p>
          </div>

          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm" data-action="toggle-pathway-all">
              ${state.pathwayShowAll ? 'Show Today\'s 4' : `Show All (${pathway.all.length})`}
            </button>
            <button class="btn btn-primary" data-action="open-module" data-module-id="${currentMod.id}">
              Continue Current ${Icons.play(14)}
            </button>
          </div>
        </div>

        <div class="pathway-grid-4">
          ${timelineCardsHtml}
        </div>
      </section>
    `;
  }

  return { render };
})();
