window.Aethermind = window.Aethermind || {};
window.Aethermind.Screens = window.Aethermind.Screens || {};

window.Aethermind.Screens.Results = (function () {
  const { Icons, Store } = window.Aethermind;

  function render() {
    const res = Store.state.lastEvaluationResult;
    if (!res) {
      return `
        <div class="card" style="padding:36px;text-align:center;">
          <h2>No evaluation submitted yet</h2>
          <p style="color:var(--text-secondary);margin:8px 0 18px;">Complete a module evaluation to view diagnostic feedback and updated mastery.</p>
          <button class="btn btn-primary" data-action="nav" data-screen="dashboard">Return to Dashboard</button>
        </div>
      `;
    }

    const nextMod = res.recommendedNextModuleId ? Store.getModuleById(res.recommendedNextModuleId) : null;
    const nextCourse = nextMod ? Store.getCourseById(nextMod.courseId) : null;
    const studentName = Store.state.student.name;

    const statusTag = res.totalScore >= 75
      ? 'Strong Progress'
      : res.totalScore >= 50
        ? 'Solid Foundation'
        : 'Diagnostic Complete';

    const weakCardHtml = res.weakConcepts.length ? `
      <article class="card" style="padding:24px;display:flex;flex-direction:column;justify-content:space-between;gap:16px;">
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <h2 style="font-size:1.125rem;font-weight:600;">Weak Concept Flagged</h2>
            <span class="badge badge-pink">Needs Retry</span>
          </div>
          ${res.weakConcepts.map((wc) => `
            <div style="background:var(--bg-subtle);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:4px;">
              <strong style="font-size:0.95rem;">${wc.concept}</strong>
              <p style="font-size:0.8125rem;color:var(--text-secondary);">${wc.tip}</p>
            </div>
          `).join('')}
        </div>
        <button class="btn btn-ghost btn-sm" style="align-self:flex-start;padding-left:0;color:var(--accent-primary);" data-action="open-module" data-module-id="${res.moduleId}">
          Retry Weak Concepts ${Icons.arrowRight(15)}
        </button>
      </article>
    ` : `
      <article class="card" style="padding:24px;display:flex;flex-direction:column;justify-content:space-between;gap:16px;">
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <h2 style="font-size:1.125rem;font-weight:600;">Concept Mastery Verified</h2>
            <span class="badge badge-success">All Clear</span>
          </div>
          <div style="background:var(--accent-soft);border-radius:12px;padding:14px;color:var(--accent-on-soft);font-size:0.86rem;">
            Every concept tested in ${res.moduleTitle} met or exceeded your target mastery threshold.
          </div>
        </div>
        <button class="btn btn-ghost btn-sm" style="align-self:flex-start;padding-left:0;color:var(--accent-primary);" data-action="open-module" data-module-id="${res.moduleId}">
          Review Lesson Notes ${Icons.arrowRight(15)}
        </button>
      </article>
    `;

    return `
      <div class="eval-container">
        <div class="study-header-bar">
          <button class="back-btn" style="padding-left:4px;" data-action="nav" data-screen="dashboard">
            ${Icons.arrowLeft(16)} Return to Dashboard
          </button>
          <span class="course-code-pill">${res.courseCode} · ${res.moduleCode} Results</span>
        </div>

        <!-- Score & Mastery Update Summary -->
        <section class="results-summary-card">
          <div style="display:flex;flex-direction:column;gap:8px;max-width:500px;">
            <span class="badge badge-success" style="align-self:flex-start;">${statusTag}</span>
            <h1 style="font-size:1.75rem;font-weight:600;">Nice work, ${studentName}</h1>
            <p style="font-size:0.9rem;color:var(--text-secondary);">
              You scored <strong style="color:var(--text-primary);">${res.earnedPoints} of ${res.totalQuestions} (${res.totalScore}%)</strong> in ${res.moduleTitle}. Your timeline has been re-ranked with updated mastery.
            </p>
          </div>

          <div class="results-score-tiles">
            <div style="background:var(--bg-subtle);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:4px;">
              <span style="font-size:0.75rem;color:var(--text-secondary);">Score</span>
              <span class="tabular-nums" style="font-family:var(--font-display);font-size:1.75rem;font-weight:600;">${res.totalScore}%</span>
            </div>
            <div style="background:var(--accent-soft);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:4px;">
              <span style="font-size:0.75rem;color:var(--accent-on-soft);">Mastery</span>
              <span class="tabular-nums" style="font-family:var(--font-display);font-size:1.75rem;font-weight:600;color:var(--accent-primary);">${res.newMastery}%</span>
              <span class="tabular-nums" style="font-size:0.72rem;font-weight:700;color:var(--success);">+${res.gain}% gain</span>
            </div>
          </div>
        </section>

        <!-- Concept Breakdown & Weak Concept Retry -->
        <section class="split-2">
          <article class="card" style="padding:24px;display:flex;flex-direction:column;gap:14px;">
            <h2 style="font-size:1.125rem;font-weight:600;">Concept Performance</h2>
            <div style="display:flex;flex-direction:column;gap:12px;">
              ${res.conceptPerf.map((c) => `
                <div style="display:flex;flex-direction:column;gap:5px;">
                  <div style="display:flex;justify-content:space-between;font-size:0.85rem;">
                    <span>${c.concept}</span>
                    <strong class="tabular-nums" style="color:${c.score >= 80 ? 'var(--success)' : 'var(--on-baby-pink)'};">${c.score}%</strong>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${c.score}%;background:${c.score >= 80 ? 'var(--accent-primary)' : 'var(--secondary-rose)'};"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </article>

          ${weakCardHtml}
        </section>

        <!-- Recommended Next Module -->
        ${nextMod ? `
          <section style="background:var(--accent-soft);border:1.5px solid var(--accent-primary);border-radius:var(--radius-lg);padding:22px 24px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
            <div style="display:flex;flex-direction:column;gap:4px;">
              <span style="font-size:0.75rem;font-weight:700;color:var(--accent-primary);">Recommended Next on Timeline</span>
              <h2 style="font-size:1.15rem;font-weight:600;">${nextMod.title} (${nextCourse.code})</h2>
              <p style="font-size:0.8125rem;color:var(--text-secondary);">Est. ${nextMod.estimatedMinutes} min · ${nextMod.adaptiveReason || 'High past-paper weight'}</p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <button class="btn btn-secondary" data-action="nav" data-screen="dashboard">
                Return to Dashboard
              </button>
              <button class="btn btn-primary" data-action="open-module" data-module-id="${nextMod.id}">
                Start Next Module ${Icons.arrowRight(15)}
              </button>
            </div>
          </section>
        ` : ''}

        <!-- Question-by-Question Explanations & Source Grounding -->
        <section style="display:flex;flex-direction:column;gap:12px;">
          <h2 style="font-size:1.125rem;font-weight:600;">Detailed Feedback &amp; Source Explanations</h2>
          ${res.breakdown.map((b, idx) => `
            <article class="card" style="padding:18px 20px;display:flex;flex-direction:column;gap:10px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="mono" style="font-size:0.8rem;font-weight:700;color:var(--text-muted);">Q${idx + 1}</span>
                  <span class="badge badge-neutral">${b.concept}</span>
                  <span class="mono" style="font-size:0.72rem;color:var(--text-muted);">${b.sourceTag}</span>
                </div>
                <span class="badge ${b.correct ? 'badge-success' : b.partial ? 'badge-warning' : 'badge-pink'}">
                  ${b.correct ? 'Correct' : b.partial ? 'Partial' : 'Needs Review'}
                </span>
              </div>
              <p style="font-weight:600;font-size:0.92rem;">${b.prompt}</p>
              <div class="split-2" style="gap:10px;font-size:0.82rem;">
                <div style="background:var(--bg-subtle);padding:10px 12px;border-radius:10px;">
                  <div style="font-size:0.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;">Your Answer</div>
                  <div style="margin-top:3px;">${b.userDisplay}</div>
                </div>
                <div style="background:var(--accent-soft);padding:10px 12px;border-radius:10px;">
                  <div style="font-size:0.7rem;font-weight:700;color:var(--accent-on-soft);text-transform:uppercase;">Expected Reasoning</div>
                  <div style="margin-top:3px;">${b.expectedDisplay}</div>
                </div>
              </div>
              <div style="font-size:0.83rem;color:var(--text-secondary);">
                <strong style="color:var(--text-primary);">Why:</strong> ${b.explanation}
              </div>
            </article>
          `).join('')}
        </section>
      </div>
    `;
  }

  return { render };
})();
