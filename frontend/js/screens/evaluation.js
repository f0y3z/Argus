window.Aethermind = window.Aethermind || {};
window.Aethermind.Screens = window.Aethermind.Screens || {};

window.Aethermind.Screens.Evaluation = (function () {
  const { Icons, Store, SeedData } = window.Aethermind;

  const ui = {
    moduleId: null,
    answers: {},
  };

  function ensureModule(moduleId) {
    if (ui.moduleId !== moduleId) {
      ui.moduleId = moduleId;
      ui.answers = {};
    }
  }

  function render(moduleId) {
    ensureModule(moduleId);
    const mod = Store.getModuleById(moduleId);
    const course = Store.getCourseById(mod.courseId);
    const content = SeedData.getModuleContent(mod, course);
    const questions = content.evaluation;

    const answeredCount = questions.filter((item) => {
      const a = ui.answers[item.id];
      return a !== undefined && a !== null && String(a).trim() !== '';
    }).length;
    const pct = Math.round((answeredCount / questions.length) * 100);

    const cardsHtml = questions.map((q, idx) => {
      const typeTitle = q.type === 'written'
        ? `Question ${idx + 1} · Written Explanation`
        : q.type === 'mcq'
          ? `Question ${idx + 1} · Multiple Choice`
          : `Question ${idx + 1} · Problem Solving`;

      const tagBadge = q.type === 'written'
        ? `<span class="badge badge-pink">${q.sourceTag || 'Explain'}</span>`
        : `<span style="font-size:0.75rem;color:var(--text-secondary);">${q.sourceTag || 'Past Paper'}</span>`;

      let inputHtml = '';
      if (q.type === 'written') {
        const val = ui.answers[q.id] || '';
        inputHtml = `
          <textarea class="eval-textarea" data-action="eval-input" data-qid="${q.id}" placeholder="Explain your conceptual reasoning clearly...">${val}</textarea>
        `;
      } else if (q.type === 'mcq') {
        inputHtml = `
          <div class="mcq-grid-2">
            ${q.options.map((opt, oIdx) => {
              const selected = ui.answers[q.id] === oIdx;
              return `
                <button type="button" class="knowledge-option ${selected ? 'selected' : ''}" style="${selected ? 'border-width:2px;' : ''}" data-action="eval-mcq" data-qid="${q.id}" data-index="${oIdx}">
                  <span class="mono" style="font-size:0.84rem;font-weight:${selected ? '600' : '500'};">${opt}</span>
                  ${selected ? Icons.checkCircle(16) : ''}
                </button>
              `;
            }).join('')}
          </div>
        `;
      } else {
        const val = ui.answers[q.id] || '';
        inputHtml = `
          <div style="display:flex;align-items:center;gap:10px;max-width:280px;">
            <input type="number" step="any" class="form-input mono" data-action="eval-input" data-qid="${q.id}" value="${val}" placeholder="Enter value..." />
            ${q.unit ? `<span class="mono" style="font-size:0.85rem;font-weight:600;color:var(--text-secondary);">${q.unit}</span>` : ''}
          </div>
        `;
      }

      return `
        <article class="card" style="padding:24px;display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <span style="font-size:0.8rem;font-weight:700;color:var(--accent-primary);">${typeTitle}</span>
            ${tagBadge}
          </div>
          <h2 style="font-size:1.05rem;font-weight:600;line-height:1.45;">${q.prompt}</h2>
          ${inputHtml}
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.74rem;color:var(--text-muted);">
            <span>Concept: ${q.concept}</span>
            <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 6px;font-size:0.72rem;" data-action="report-error">
              ${Icons.flag(12)} Report an error
            </button>
          </div>
        </article>
      `;
    }).join('');

    return `
      <div class="eval-container">
        <div class="study-header-bar">
          <button class="back-btn" style="padding-left:4px;" data-action="open-module" data-module-id="${mod.id}">
            ${Icons.arrowLeft(16)} Back to Module
          </button>

          <div style="display:flex;align-items:center;gap:12px;">
            <span id="eval-answered-label" class="tabular-nums" style="font-size:0.8125rem;font-weight:600;color:var(--text-secondary);">
              ${answeredCount} of ${questions.length} answered
            </span>
            <div class="progress-track" style="width:120px;">
              <div id="eval-progress-fill" class="progress-fill" style="width:${pct}%;"></div>
            </div>
          </div>

          <button type="button" class="btn btn-primary btn-sm" data-action="eval-submit" data-module-id="${mod.id}">
            Submit
          </button>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;">
          ${cardsHtml}
        </div>

        <div style="display:flex;justify-content:flex-end;padding-top:6px;">
          <button type="button" class="btn btn-primary" data-action="eval-submit" data-module-id="${mod.id}">
            Submit &amp; View Results ${Icons.arrowRight(16)}
          </button>
        </div>
      </div>
    `;
  }

  function handleAction(action, el) {
    if (action === 'eval-mcq') {
      ui.answers[el.dataset.qid] = Number(el.dataset.index);
      Store.notify();
    } else if (action === 'eval-submit') {
      Store.submitEvaluation(ui.moduleId, ui.answers);
      ui.moduleId = null;
    } else if (action === 'report-error') {
      Store.showToast('Issue flagged for review against source sheet');
    }
  }

  function handleInput(qid, value) {
    ui.answers[qid] = value;
    // Update progress indicator DOM directly without re-rendering textarea
    const mod = Store.getModuleById(ui.moduleId);
    const course = Store.getCourseById(mod.courseId);
    const questions = SeedData.getModuleContent(mod, course).evaluation;
    const answeredCount = questions.filter((item) => {
      const a = ui.answers[item.id];
      return a !== undefined && a !== null && String(a).trim() !== '';
    }).length;
    const pct = Math.round((answeredCount / questions.length) * 100);
    const lbl = document.getElementById('eval-answered-label');
    const bar = document.getElementById('eval-progress-fill');
    if (lbl) lbl.textContent = `${answeredCount} of ${questions.length} answered`;
    if (bar) bar.style.width = `${pct}%`;
  }

  return { render, handleAction, handleInput };
})();
