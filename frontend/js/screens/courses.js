window.Aethermind = window.Aethermind || {};
window.Aethermind.Screens = window.Aethermind.Screens || {};

window.Aethermind.Screens.Courses = (function () {
  const { Icons, Store } = window.Aethermind;

  function render() {
    const { state } = Store;

    const cards = state.courses.map((course) => {
      const stats = Store.getCourseStats(course.id);
      const isRisk = stats.verdictTone !== 'success';
      return `
        <article class="course-card" style="--course-color:${course.color};cursor:default;">
          <div class="course-card-banner" style="padding:18px 22px;">
            <div class="course-card-banner-top">
              <span class="course-banner-code">${course.code}</span>
              <span class="course-banner-exam ${course.daysUntilExam <= 7 ? 'urgent' : ''} tabular-nums">
                Exam: ${course.nextExamShort} · ${course.daysUntilExam}d left
              </span>
            </div>
            <h2 style="font-size:1.3rem;font-weight:600;color:#FFFFFF;">${course.name}</h2>
            <p style="font-size:0.82rem;color:rgba(255,255,255,0.85);">${course.subtitle} · ${course.instructor}</p>
          </div>

          <div class="course-card-body" style="padding:20px 22px;">
            <p style="font-size:0.85rem;color:var(--text-secondary);line-height:1.5;">${course.description}</p>

            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;background:var(--bg-subtle);padding:12px;border-radius:10px;">
              <div>
                <div style="font-size:0.68rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;">Mastery</div>
                <div class="tabular-nums" style="font-size:0.95rem;font-weight:700;color:${course.color};">${stats.mastery}%</div>
              </div>
              <div>
                <div style="font-size:0.68rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;">Modules</div>
                <div class="tabular-nums" style="font-size:0.95rem;font-weight:700;">${stats.completedModules}/${stats.totalModules}</div>
              </div>
              <div>
                <div style="font-size:0.68rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;">Sources</div>
                <div class="tabular-nums" style="font-size:0.95rem;font-weight:700;">${course.resourcesCount} files</div>
              </div>
            </div>

            <div class="progress-track">
              <div class="progress-fill" style="width:${stats.progress}%;background:${course.color};"></div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <span class="badge ${isRisk ? 'badge-pink' : 'badge-success'}">
                Verdict: ${stats.verdict} ${isRisk ? `— ${stats.verdictFix}` : ''}
              </span>
              <div style="display:flex;gap:8px;">
                <button class="btn btn-secondary btn-sm" data-action="open-upload" data-course-id="${course.id}">
                  ${Icons.upload(14)} Add Material
                </button>
                <button class="btn btn-primary btn-sm" data-action="open-course" data-course-id="${course.id}">
                  Open Course ${Icons.arrowRight(14)}
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    return `
      <div class="dash-welcome">
        <div>
          <div class="dash-date">${state.courses.length} Active Courses · Fall 2026</div>
          <h1 class="dash-greeting">My Courses</h1>
        </div>
        <button class="btn btn-primary" data-action="open-upload">
          ${Icons.plus(16)} Add Course Resource
        </button>
      </div>

      <div class="split-2">
        ${cards}
      </div>
    `;
  }

  return { render };
})();
