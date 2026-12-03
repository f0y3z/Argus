window.Aethermind = window.Aethermind || {};
window.Aethermind.Screens = window.Aethermind.Screens || {};

window.Aethermind.Screens.Profile = (function () {
  const { Icons, Charts, Store, SeedData } = window.Aethermind;

  let selectedGraphNodeId = null;

  function selectGraphNode(moduleId) {
    selectedGraphNodeId = selectedGraphNodeId === moduleId ? null : moduleId;
    Store.notify();
  }

  function clearGraphNode() {
    selectedGraphNodeId = null;
    Store.notify();
  }

  function render() {
    const { state } = Store;
    const { student, analytics } = state;
    const overallMastery = Store.getOverallMastery();

    const learntCount = state.modules.filter((m) => m.status === 'completed').length;
    const unlearntCount = state.modules.length - learntCount;
    const graphData = Charts.moduleDependencyGraph(state.modules, state.courses, selectedGraphNodeId);

    // Inspector info for selected graph node
    let inspectorHtml = `
      <div class="cs-graph-inspector">
        <span style="color:var(--text-secondary);">
          Click any node in the graph above to inspect prerequisite &amp; cross-course connections, or click <strong>Open Module</strong> to study.
        </span>
        <span class="mono" style="font-size:0.75rem;color:var(--text-muted);">${state.modules.length} nodes · ${graphData.edges.length} edges</span>
      </div>
    `;

    if (selectedGraphNodeId) {
      const selMod = Store.getModuleById(selectedGraphNodeId);
      const selCourse = Store.getCourseById(selMod.courseId);
      const isLearnt = selMod.status === 'completed';
      const connectedNames = graphData.edges
        .filter((e) => e.from === selectedGraphNodeId || e.to === selectedGraphNodeId)
        .map((e) => {
          const otherId = e.from === selectedGraphNodeId ? e.to : e.from;
          const other = Store.getModuleById(otherId);
          return `${other.title} (${e.kind === 'cross' ? e.label : 'Prerequisite'})`;
        });

      inspectorHtml = `
        <div class="cs-graph-inspector" style="background:${isLearnt ? 'var(--cream-green-soft)' : 'var(--baby-pink-soft)'};border-color:${isLearnt ? 'var(--accent-primary)' : 'var(--secondary-rose)'};">
          <div style="display:flex;flex-direction:column;gap:3px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="badge ${isLearnt ? 'badge-success' : 'badge-pink'}">${isLearnt ? 'Learnt' : 'Not Learnt'}</span>
              <strong style="font-size:0.95rem;">${selCourse.code} · ${selMod.title}</strong>
              <span class="mono" style="font-size:0.75rem;">(${selMod.mastery}% mastery)</span>
            </div>
            <div style="font-size:0.78rem;color:var(--text-secondary);">
              ${connectedNames.length ? `Connected to: ${connectedNames.join(' · ')}` : 'Standalone foundational module'}
            </div>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="clear-graph-node">Show All</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="open-module" data-module-id="${selMod.id}">
              Open Module ${Icons.arrowRight(14)}
            </button>
          </div>
        </div>
      `;
    }

    const courseBarsHtml = state.courses.map((c) => {
      const st = Store.getCourseStats(c.id);
      return `
        <div style="display:flex;flex-direction:column;gap:5px;">
          <div style="display:flex;justify-content:space-between;font-size:0.8125rem;font-weight:600;">
            <span>${c.name}</span>
            <span class="mono tabular-nums" style="font-size:0.75rem;">${st.mastery}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${st.mastery}%;background:${c.color};"></div>
          </div>
        </div>
      `;
    }).join('');

    const heatHtml = analytics.heatmapCells.map((lvl, idx) => {
      const dataLvl = lvl === 'warn' ? 'warn' : String(lvl);
      const mins = lvl === 'warn' ? 20 : lvl * 25;
      return `<span class="heat-cell" data-level="${dataLvl}" title="Day ${idx + 1}: ${mins} min studied"></span>`;
    }).join('');

    return `
      <!-- Personal Information Card -->
      <section class="profile-hero">
        <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">
          <img src="${student.avatarUrl}" alt="${student.name}" class="profile-avatar-lg"
            onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" />
          <div class="profile-avatar-lg" style="display:none;">${student.initials}</div>

          <div style="display:flex;flex-direction:column;gap:4px;">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
              <h1 style="font-size:1.7rem;font-weight:600;">${student.name}</h1>
              <span class="mono badge badge-accent">${student.academicYear}</span>
            </div>
            <p style="font-size:0.9rem;color:var(--text-secondary);">
              ${student.university} · ${student.department}
            </p>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:0.8rem;color:var(--text-secondary);margin-top:2px;">
              <span>Active Learning Preset:</span>
              <select class="form-input" style="width:auto;padding:4px 10px;font-size:0.78rem;font-weight:600;" data-action="pref-change" data-pref="teachingPreset">
                ${SeedData.TEACHING_PRESETS.map((p) => `<option ${student.preferences.teachingPreset === p ? 'selected' : ''}>${p}</option>`).join('')}
              </select>
              <span>· ${student.preferences.sessionLength} focus blocks · Best window: ${student.preferences.peakWindow}</span>
            </div>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:12px;">
          <div style="background:var(--baby-pink);border-radius:12px;padding:12px 16px;display:flex;flex-direction:column;">
            <span style="font-size:0.75rem;color:var(--on-baby-pink);">Study Streak</span>
            <strong class="tabular-nums" style="font-family:var(--font-display);font-size:1.25rem;color:var(--on-baby-pink);">${student.streakDays} days</strong>
          </div>
          <div style="background:var(--cream-green);border-radius:12px;padding:12px 16px;display:flex;flex-direction:column;">
            <span style="font-size:0.75rem;color:var(--accent-on-soft);">Est. Retention</span>
            <strong class="tabular-nums" style="font-family:var(--font-display);font-size:1.25rem;color:var(--accent-primary);">${student.estimatedRetention}%</strong>
          </div>
        </div>
      </section>

      <!-- 6-Card Learning Statistics Grid -->
      <section aria-label="Learning Statistics" class="kpi-grid-6">
        <article class="kpi-tile">
          <span style="font-size:0.75rem;color:var(--text-secondary);">Total Hours</span>
          <strong class="tabular-nums" style="font-family:var(--font-display);font-size:1.4rem;">${student.totalStudyHours}h</strong>
        </article>
        <article class="kpi-tile">
          <span style="font-size:0.75rem;color:var(--text-secondary);">Modules Done</span>
          <strong class="tabular-nums" style="font-family:var(--font-display);font-size:1.4rem;">${student.completedModulesTotal}</strong>
        </article>
        <article class="kpi-tile">
          <span style="font-size:0.75rem;color:var(--text-secondary);">MCQ Accuracy</span>
          <strong class="tabular-nums" style="font-family:var(--font-display);font-size:1.4rem;color:var(--accent-primary);">${student.mcqAccuracy}%</strong>
        </article>
        <article class="kpi-tile">
          <span style="font-size:0.75rem;color:var(--text-secondary);">Explainer Avg</span>
          <strong class="tabular-nums" style="font-family:var(--font-display);font-size:1.4rem;">${student.explainerAvg}%</strong>
        </article>
        <article class="kpi-tile">
          <span style="font-size:0.75rem;color:var(--text-secondary);">Overall Mastery</span>
          <strong class="tabular-nums" style="font-family:var(--font-display);font-size:1.4rem;">${overallMastery}%</strong>
        </article>
        <article class="kpi-tile">
          <span style="font-size:0.75rem;color:var(--text-secondary);">Reviews Due</span>
          <strong class="tabular-nums" style="font-family:var(--font-display);font-size:1.4rem;color:var(--on-baby-pink);">${student.reviewsDue}</strong>
        </article>
      </section>

      <!-- CS MODULE CROSS-MATCHING & PREREQUISITE GRAPH -->
      <section class="cs-graph-card" aria-labelledby="cs-graph-heading">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;">
          <div>
            <h2 id="cs-graph-heading" style="font-size:1.15rem;font-weight:600;">Module Cross-Matching &amp; Dependency Graph</h2>
            <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:2px;">
              Interactive CS knowledge graph of all ${state.modules.length} modules — solid edges show course prerequisites; dashed edges show cross-course concept links.
            </p>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:0.76rem;font-weight:600;">
            <span class="badge" style="background:#D8EDE0;color:#183E28;border:1px solid #46785A;">
              ● Learnt (${learntCount})
            </span>
            <span class="badge" style="background:#FFD9DE;color:#662431;border:1px solid #9E5260;">
              ● Not Learnt (${unlearntCount})
            </span>
            <span class="mono" style="color:var(--text-secondary);">──▶ Prereq</span>
            <span class="mono" style="color:var(--secondary-rose);">- -▶ Cross-Link</span>
          </div>
        </div>

        <div class="cs-graph-scroll">
          ${graphData.svg}
        </div>

        ${inspectorHtml}
      </section>

      <!-- Mastery Trend & Heatmap -->
      <section class="analytics-grid-12">
        <article class="card" style="padding:24px;display:flex;flex-direction:column;gap:18px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <h2 style="font-size:1.125rem;font-weight:600;">Mastery &amp; Quiz Accuracy Trend</h2>
              <div style="display:flex;gap:14px;font-size:0.75rem;margin-top:3px;">
                <span style="color:var(--accent-primary);font-weight:600;">● Mastery</span>
                <span style="color:var(--secondary-rose);font-weight:600;">--- Quiz Accuracy</span>
              </div>
            </div>
            <span class="tabular-nums" style="font-size:0.75rem;font-weight:700;color:var(--success);">+14% this month</span>
          </div>

          <div style="background:var(--bg-subtle);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:8px;">
            ${Charts.masteryTrendChart(analytics.trendPoints)}
            <div class="mono" style="display:flex;justify-content:space-between;font-size:0.7rem;color:var(--text-secondary);">
              <span>Oct 12</span><span>Oct 26</span><span>Nov 9</span><span>Nov 23</span><span>Dec 3</span>
            </div>
          </div>

          <div class="split-2" style="gap:14px;">
            ${courseBarsHtml}
          </div>
        </article>

        <article class="card" style="padding:24px;display:flex;flex-direction:column;justify-content:space-between;gap:16px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <h2 style="font-size:1.125rem;font-weight:600;">Study Consistency Heatmap</h2>
            <span style="font-size:0.75rem;color:var(--text-secondary);">10 weeks</span>
          </div>

          <div class="heatmap-10" aria-label="Study consistency heatmap">
            ${heatHtml}
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;padding-top:12px;border-top:1px solid var(--border-subtle);font-size:0.8125rem;">
            <div style="display:flex;justify-content:space-between;gap:10px;">
              <span style="color:var(--text-secondary);">Weakest concept</span>
              <strong style="color:var(--on-baby-pink);">${analytics.weakestConcept}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;gap:10px;">
              <span style="color:var(--text-secondary);">Repeated mistake</span>
              <strong>${analytics.repeatedMistakeTop}</strong>
            </div>
          </div>
        </article>
      </section>

      <!-- Repeated Mistakes & Saved Revision Queue (Visual Diagrams) -->
      <section class="split-2">
        <article class="card" style="padding:24px;display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 style="font-size:1.125rem;font-weight:600;">Frequently Repeated Mistakes</h2>
            <span class="badge badge-pink">9 total</span>
          </div>
          ${Charts.repeatedMistakesDiagram(analytics.repeatedMistakes)}
        </article>

        <article class="card" style="padding:24px;display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 style="font-size:1.125rem;font-weight:600;">Saved for Spaced Revision</h2>
            <span class="badge badge-accent">${state.savedRevisionConcepts.length} queued</span>
          </div>
          ${Charts.revisionQueueDiagram(state.savedRevisionConcepts, state.modules)}
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            ${state.savedRevisionConcepts.map((item) => `
              <button class="btn btn-soft btn-sm" data-action="open-module" data-module-id="${item.moduleId}">
                ${item.courseCode}: ${item.title.length > 22 ? item.title.slice(0, 20) + '…' : item.title} ${Icons.arrowRight(13)}
              </button>
            `).join('')}
          </div>
        </article>
      </section>
    `;
  }

  return { render, selectGraphNode, clearGraphNode };
})();
