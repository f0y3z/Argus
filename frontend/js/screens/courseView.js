window.Aethermind = window.Aethermind || {};
window.Aethermind.Screens = window.Aethermind.Screens || {};

window.Aethermind.Screens.CourseView = (function () {
  const { Icons, Store } = window.Aethermind;

  function render(courseId) {
    const course = Store.getCourseById(courseId);
    const modules = Store.getCourseModules(course.id);
    const stats = Store.getCourseStats(course.id);

    const activeMod = modules.find((m) => m.status === 'in_progress') || modules.find((m) => m.status !== 'completed') || modules[0];
    const pacePct = Math.min(100, Math.round((course.currentPaceMinPerDay / Math.max(1, course.requiredPaceMinPerDay)) * 100));

    const moduleCardsHtml = modules.map((mod) => {
      const isDone = mod.status === 'completed';
      const isActive = mod.id === activeMod.id && !isDone;
      const isHighWeight = !isDone && !isActive && (mod.priority === 'High' || mod.priority === 'Critical');

      let badgeHtml = `<span class="badge badge-neutral">Upcoming</span>`;
      let extraStyle = '';
      if (isDone) badgeHtml = `<span class="badge badge-success">Completed</span>`;
      else if (isActive) badgeHtml = `<span class="badge badge-primary-solid">In Progress</span>`;
      else if (isHighWeight) {
        badgeHtml = `<span class="badge badge-pink">High Exam Weight</span>`;
        extraStyle = 'background:var(--baby-pink-soft);border-color:rgba(142,71,84,0.32);';
      }

      return `
        <article class="module-path-card ${isActive ? 'active' : ''} ${isDone ? 'completed' : ''}" style="${extraStyle}" data-action="open-module" data-module-id="${mod.id}">
          <div style="display:flex;flex-direction:column;gap:7px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span class="mono" style="font-size:0.72rem;font-weight:600;color:${isActive ? 'var(--accent-primary)' : 'var(--text-secondary)'};">${mod.moduleCode}</span>
              ${badgeHtml}
            </div>
            <h3 style="font-size:1rem;font-weight:600;">${mod.title}</h3>
            <p class="tabular-nums" style="font-size:0.78rem;color:var(--text-secondary);">
              ${mod.status === 'not_started' ? `Not started · Est. ${mod.estimatedMinutes} min` : isActive ? `${mod.mastery}% mastery · ${mod.estimatedMinutes} min left` : `${mod.mastery}% mastery · ${mod.estimatedMinutes} min`}
            </p>
            ${mod.prerequisites && mod.prerequisites.length ? `
              <div style="font-size:0.72rem;color:var(--text-muted);margin-top:2px;">
                Prereq: ${mod.prerequisites[0]}
              </div>
            ` : ''}
          </div>

          <span style="display:inline-flex;align-items:center;gap:4px;font-size:0.8rem;font-weight:600;color:${isDone || isActive ? 'var(--accent-primary)' : 'var(--text-secondary)'};">
            ${isDone ? 'Review' : isActive ? `Continue ${Icons.arrowRight(14)}` : 'Preview'}
          </span>
        </article>
      `;
    }).join('');

    const verdictBadgeCls = stats.verdictTone === 'success' ? 'badge-success' : stats.verdictTone === 'warning' ? 'badge-warning' : 'badge-pink';

    return `
      <div class="back-bar">
        <button class="back-btn" data-action="back">
          ${Icons.arrowLeft(16)} Back to Dashboard
        </button>
        <div style="display:flex;align-items:center;gap:10px;">
          <button class="btn btn-secondary btn-sm" data-action="open-upload" data-course-id="${course.id}">
            ${Icons.upload(14)} Add Material
          </button>
          <span class="course-code-pill" style="--course-color:${course.color};">${course.code}</span>
        </div>
      </div>

      <!-- Top Course Summary -->
      <section class="course-hero">
        <div style="display:flex;flex-direction:column;gap:8px;max-width:650px;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
            <span class="badge ${course.daysUntilExam <= 7 ? 'badge-pink' : 'badge-neutral'} tabular-nums">
              Exam: ${course.nextExamShort} · ${course.daysUntilExam} days left
            </span>
            <span class="badge badge-accent tabular-nums">${stats.mastery}% Overall Mastery</span>
          </div>
          <h1 style="font-size:1.75rem;font-weight:600;">${course.name}: ${course.subtitle}</h1>
          <p style="font-size:0.9rem;color:var(--text-secondary);">${course.description}</p>
        </div>

        <button class="btn btn-primary" data-action="open-module" data-module-id="${activeMod.id}">
          Continue ${activeMod.moduleCode} ${Icons.arrowRight(16)}
        </button>
      </section>

      <!-- Horizontal Module Pathway -->
      <section aria-labelledby="pathway-modules-heading" style="display:flex;flex-direction:column;gap:14px;">
        <div class="section-head">
          <h2 id="pathway-modules-heading" class="section-title">Module Pathway</h2>
          <span style="font-size:0.8125rem;color:var(--text-secondary);">Prerequisite order</span>
        </div>
        <div class="module-pathway-grid">
          ${moduleCardsHtml}
        </div>
      </section>

      <!-- Bottom Pace & Deadline Verdict Section -->
      <section aria-labelledby="pace-heading" class="pace-verdict-card">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;">
          <div>
            <h2 id="pace-heading" class="section-title">Pace &amp; Deadline Verdict</h2>
            <p style="font-size:0.9rem;color:var(--text-secondary);margin-top:4px;">
              ${stats.progress}% learned · At your current pace (${course.currentPaceMinPerDay} min/day), finishing takes ~${stats.estimatedDaysNeeded} days${stats.paceDelta < 0 ? `, past your ${course.nextExamShort} exam.` : `, ahead of your ${course.nextExamShort} exam.`}
            </p>
          </div>
          <span class="badge ${verdictBadgeCls}" style="padding:7px 14px;font-size:0.8rem;">
            Verdict: ${stats.verdict}${stats.paceDelta < 0 ? ` — ${stats.verdictFix}` : ''}
          </span>
        </div>

        <div class="pace-metrics-3">
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;justify-content:space-between;font-size:0.8rem;">
              <span style="color:var(--text-secondary);">Current vs. Required Pace</span>
              <strong class="tabular-nums">${course.currentPaceMinPerDay} / ${course.requiredPaceMinPerDay} min/day</strong>
            </div>
            <div class="progress-track lg">
              <div class="progress-fill" style="width:${pacePct}%;"></div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:4px;">
            <span style="font-size:0.8rem;color:var(--text-secondary);">Concepts Mastered</span>
            <strong class="tabular-nums" style="font-family:var(--font-display);font-size:1.15rem;">
              ${course.conceptsMastered} of ${course.totalConcepts} concepts
            </strong>
          </div>

          <div style="display:flex;flex-direction:column;gap:4px;">
            <span style="font-size:0.8rem;color:var(--text-secondary);">Exam Readiness Estimate</span>
            <strong class="tabular-nums" style="font-family:var(--font-display);font-size:1.15rem;color:var(--accent-primary);">
              ${stats.examReadiness}% (Target: ${course.targetReadiness}%)
            </strong>
          </div>
        </div>
      </section>
    `;
  }

  return { render };
})();
