window.Aethermind = window.Aethermind || {};
window.Aethermind.Screens = window.Aethermind.Screens || {};

window.Aethermind.Screens.ModuleLearning = (function () {
  const { Icons, Charts, Store, SeedData } = window.Aethermind;

  const ui = {
    altExplainOpen: false,
    exampleIdx: 0,
    revealedMicroSteps: 1,
    kcSelected: null,
    hintOpen: false,
    solutionOpen: false,
    aiMessages: [],
    lastModuleId: null,
  };

  function resetIfNeeded(moduleId, mod, course, preset) {
    if (ui.lastModuleId !== moduleId) {
      ui.lastModuleId = moduleId;
      ui.altExplainOpen = false;
      ui.exampleIdx = 0;
      ui.revealedMicroSteps = 1;
      ui.kcSelected = null;
      ui.hintOpen = false;
      ui.solutionOpen = false;
      ui.aiMessages = [
        {
          role: 'assistant',
          text: `Tuned to <strong>${preset}</strong> for <strong>${mod.title}</strong> (${mod.sourceCitation || course.code}). Ask anything as you study.`,
        },
      ];
    }
  }

  function presetMeta(preset) {
    switch (preset) {
      case 'Example-First':
        return {
          badge: 'Leads with Worked Example',
          reason: 'Selected because your quiz accuracy jumped +14% when examples precede formal theory.',
        };
      case 'Concept-First':
        return {
          badge: 'Theory & Derivation First',
          reason: 'Presents formal definitions and source-cited principles before worked applications.',
        };
      case 'Small-Steps & Slow Pace':
        return {
          badge: 'Scaffolded Micro-Steps',
          reason: 'Breaks dense topics into bite-sized 2-minute steps with gradual reveal.',
        };
      case 'Diagram-Heavy':
        return {
          badge: 'Visual Schema Lead',
          reason: 'Elevates spatial diagrams and symbol mappings before equations.',
        };
      case 'Quick Recap':
        return {
          badge: 'High-Yield Exam Sheet',
          reason: 'Compresses lesson into exam-day formulas, pitfalls, and rapid recall.',
        };
      case 'Challenge-Heavy':
        return {
          badge: 'Problem-First Mode',
          reason: 'Tests your intuition with an active challenge before revealing the explanation.',
        };
      default:
        return {
          badge: 'Adaptive Layout',
          reason: 'Tailored to your measured study behavior.',
        };
    }
  }

  function render(moduleId) {
    const mod = Store.getModuleById(moduleId);
    const course = Store.getCourseById(mod.courseId);
    const content = SeedData.getModuleContent(mod, course);
    const preset = Store.state.student.preferences.teachingPreset || 'Example-First';
    resetIfNeeded(mod.id, mod, course, preset);

    const understoodMap = Store.state.understoodSections[mod.id] || {};
    const savedConcept = Store.isConceptSaved(mod.title, mod.id);
    const example = content.workedExamples[ui.exampleIdx % content.workedExamples.length];
    const kc = content.quickCheck;
    const kcAnswered = ui.kcSelected !== null;
    const meta = presetMeta(preset);

    // 1. Core Concept Card (adapts for Quick Recap / Diagram-Heavy / Small-Steps)
    const conceptCardHtml = (() => {
      if (preset === 'Quick Recap') {
        return `
          <article class="lesson-card">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
              <span class="mono badge badge-accent">${content.sourceCitation}</span>
              <span class="badge badge-pink">Rapid Exam Recap</span>
            </div>
            <h1 style="font-size:1.4rem;font-weight:600;">${content.conceptTitle} — High-Yield Sheet</h1>
            <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:0.94rem;color:var(--text-secondary);">
              <li><strong style="color:var(--text-primary);">Core Rule:</strong> ${content.summary}</li>
              <li><strong style="color:var(--text-primary);">Mental Model:</strong> ${content.analogy}</li>
              <li><strong style="color:var(--text-primary);">Exam Trap:</strong> Watch boundary &amp; symmetry assumptions before applying shortcuts.</li>
            </ul>
            <div class="formula-box">${content.formula}</div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:12px;border-top:1px solid var(--border-subtle);">
              <button type="button" class="btn btn-secondary btn-sm" data-action="save-concept" data-title="${mod.title}" data-course-code="${course.code}" data-module-id="${mod.id}">
                ${Icons.bookmark(15)} ${savedConcept ? 'Saved ✓' : 'Save for Revision'}
              </button>
              <button type="button" class="btn ${understoodMap.main ? 'btn-primary' : 'btn-soft'} btn-sm" style="margin-left:auto;" data-action="mark-understood" data-module-id="${mod.id}" data-section="main">
                ${Icons.check(15)} ${understoodMap.main ? 'Understood ✓' : 'Mark Understood'}
              </button>
            </div>
          </article>
        `;
      }

      if (preset === 'Small-Steps & Slow Pace') {
        const microSteps = [
          { title: 'Micro-Step 1 · Intuition', body: content.analogy },
          { title: 'Micro-Step 2 · Core Principle', body: content.summary },
          { title: 'Micro-Step 3 · Governing Formula', body: content.formula, mono: true },
        ];
        return `
          <article class="lesson-card">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
              <span class="mono badge badge-accent">${content.sourceCitation}</span>
              <span class="tabular-nums badge badge-neutral">Step ${Math.min(ui.revealedMicroSteps, microSteps.length)} of ${microSteps.length}</span>
            </div>
            <h1 style="font-size:1.4rem;font-weight:600;">${content.conceptTitle}</h1>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${microSteps.map((ms, idx) => {
                const shown = idx < ui.revealedMicroSteps;
                return `
                  <div class="micro-step-box ${shown ? 'revealed' : ''}">
                    <strong style="font-size:0.84rem;color:${shown ? 'var(--accent-on-soft)' : 'var(--text-muted)'};">${ms.title}</strong>
                    ${shown
                      ? `<div class="${ms.mono ? 'mono' : ''}" style="font-size:0.9rem;color:${ms.mono ? 'var(--accent-primary)' : 'var(--text-primary)'};">${ms.body}</div>`
                      : `<span style="font-size:0.78rem;color:var(--text-muted);font-style:italic;">Click below when ready for the next bite-sized step.</span>`}
                  </div>
                `;
              }).join('')}
            </div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:12px;border-top:1px solid var(--border-subtle);">
              ${ui.revealedMicroSteps < microSteps.length
                ? `<button type="button" class="btn btn-primary btn-sm" data-action="reveal-micro-step">Next Micro-Step ${Icons.arrowRight(14)}</button>`
                : `<span class="badge badge-success">All micro-steps unlocked</span>`}
              <button type="button" class="btn ${understoodMap.main ? 'btn-primary' : 'btn-soft'} btn-sm" style="margin-left:auto;" data-action="mark-understood" data-module-id="${mod.id}" data-section="main">
                ${Icons.check(15)} ${understoodMap.main ? 'Understood ✓' : 'Mark Understood'}
              </button>
            </div>
          </article>
        `;
      }

      const diagramFirst = preset === 'Diagram-Heavy';
      return `
        <article class="lesson-card">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
            <span class="mono badge badge-accent">${content.sourceCitation}</span>
            <span class="tabular-nums" style="font-size:0.78rem;font-weight:600;color:var(--text-secondary);">
              ${mod.mastery}% mastery · ${mod.estimatedMinutes} min
            </span>
          </div>

          <h1 style="font-size:1.45rem;font-weight:600;">${content.conceptTitle}</h1>

          ${diagramFirst ? `
            <div>${Charts.conceptDiagram(content.svgType, course.color)}</div>
            <p style="font-size:0.98rem;color:var(--text-secondary);line-height:1.65;">${content.summary}</p>
            <div class="formula-box">${content.formula}</div>
          ` : `
            <p style="font-size:0.98rem;color:var(--text-secondary);line-height:1.65;">${content.summary}</p>
            <div class="formula-box">${content.formula}</div>
            <div>${Charts.conceptDiagram(content.svgType, course.color)}</div>
          `}

          ${ui.altExplainOpen ? `
            <div class="alt-explain-box">
              <strong style="display:block;margin-bottom:4px;font-size:0.82rem;">Alternative Explanation (${preset})</strong>
              ${content.altExplanation}
            </div>
          ` : ''}

          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:14px;border-top:1px solid var(--border-subtle);">
            <button type="button" class="btn btn-soft btn-sm" data-action="toggle-alt-explain">
              ${Icons.lightbulb(15)} ${ui.altExplainOpen ? 'Hide Alternative' : 'Explain Differently'}
            </button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="save-concept" data-title="${mod.title}" data-course-code="${course.code}" data-module-id="${mod.id}">
              ${Icons.bookmark(15)} ${savedConcept ? 'Saved ✓' : 'Save for Revision'}
            </button>
            <button type="button" class="btn ${understoodMap.main ? 'btn-primary' : 'btn-soft'} btn-sm" style="margin-left:auto;" data-action="mark-understood" data-module-id="${mod.id}" data-section="main">
              ${Icons.check(15)} ${understoodMap.main ? 'Understood ✓' : 'Mark Understood'}
            </button>
          </div>
        </article>
      `;
    })();

    // 2. Worked Example Card
    const workedExampleCardHtml = `
      <article class="lesson-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <span style="font-size:0.8125rem;font-weight:700;color:var(--accent-primary);">
            ${preset === 'Example-First' ? 'Lead Worked Example' : 'Worked Example'} (${(ui.exampleIdx % content.workedExamples.length) + 1} of ${content.workedExamples.length})
          </span>
          <button type="button" class="btn btn-ghost btn-sm" style="color:var(--accent-primary);" data-action="another-example">
            ${Icons.refresh(14)} Give Another Example
          </button>
        </div>

        <h2 style="font-size:1.05rem;font-weight:600;">${example.title}</h2>

        <div class="example-steps-3">
          ${example.steps.map((st) => `
            <div class="example-step-tile">
              <span style="font-size:0.75rem;font-weight:700;color:var(--text-primary);">${st.label}</span>
              <span class="${st.mono ? 'mono' : ''}" style="font-size:0.8rem;color:${st.mono ? 'var(--accent-primary)' : 'var(--text-secondary)'};margin-top:2px;">
                ${st.detail}
              </span>
            </div>
          `).join('')}
        </div>

        <div style="padding:10px 14px;border-radius:10px;background:var(--success-bg);color:var(--success-on);font-size:0.82rem;font-weight:500;">
          <strong>Key Takeaway:</strong> ${example.takeaway}
        </div>
      </article>
    `;

    // 3. Practice / Challenge Card
    const practiceCardHtml = `
      <article class="lesson-card" style="${preset === 'Challenge-Heavy' ? 'border:1.5px solid var(--secondary-rose);background:var(--baby-pink-soft);' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span style="font-size:0.8125rem;font-weight:700;color:${preset === 'Challenge-Heavy' ? 'var(--on-baby-pink)' : 'var(--text-primary)'};">
            ${preset === 'Challenge-Heavy' ? 'Diagnostic Challenge First' : 'Practice Check (Before Evaluation)'}
          </span>
          <span class="badge ${preset === 'Challenge-Heavy' ? 'badge-pink' : 'badge-neutral'}">
            ${preset === 'Challenge-Heavy' ? 'Try Before Theory' : 'Self-Check'}
          </span>
        </div>
        <p style="font-size:0.9rem;color:var(--text-secondary);">${content.practiceQuestion.question}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" data-action="toggle-hint">
            ${Icons.lightbulb(14)} ${ui.hintOpen ? 'Hide Hint' : 'Show Hint'}
          </button>
          <button type="button" class="btn btn-soft btn-sm" data-action="toggle-solution">
            ${ui.solutionOpen ? 'Hide Solution' : 'Check Solution'}
          </button>
        </div>
        ${ui.hintOpen ? `<div class="alt-explain-box"><strong>Hint:</strong> ${content.practiceQuestion.hint}</div>` : ''}
        ${ui.solutionOpen ? `<div style="padding:12px 14px;border-radius:10px;background:var(--success-bg);color:var(--success-on);font-size:0.84rem;"><strong>Solution:</strong> ${content.practiceQuestion.solution}</div>` : ''}
      </article>
    `;

    // Order lesson cards dynamically based on the student's active Learning Pattern!
    let orderedCardsHtml = '';
    if (preset === 'Example-First') {
      orderedCardsHtml = workedExampleCardHtml + conceptCardHtml + practiceCardHtml;
    } else if (preset === 'Challenge-Heavy') {
      orderedCardsHtml = practiceCardHtml + workedExampleCardHtml + conceptCardHtml;
    } else if (preset === 'Quick Recap') {
      orderedCardsHtml = conceptCardHtml + workedExampleCardHtml;
    } else {
      orderedCardsHtml = conceptCardHtml + workedExampleCardHtml + practiceCardHtml;
    }

    // Permanent Sider-Style Embedded Argus AI Chatbot Window
    const permanentChatHtml = `
      <section class="argus-chat-panel" aria-label="Argus Sider AI Chatbot">
        <div class="argus-chat-header">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="width:30px;height:30px;border-radius:9px;background:var(--accent-primary);color:#fff;display:grid;place-items:center;flex-shrink:0;">
              ${Icons.logo(16)}
            </span>
            <div>
              <div style="font-size:0.92rem;font-weight:700;color:var(--text-primary);line-height:1.15;">Argus AI</div>
              <div class="mono" style="font-size:0.68rem;color:var(--accent-on-soft);">${preset} · Source-Cited</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="badge badge-success" style="font-size:0.68rem;">Live</span>
            <button type="button" class="micro-btn" data-action="clear-ai-chat" title="Reset chat">Clear</button>
          </div>
        </div>

        <div class="argus-chat-messages">
          ${ui.aiMessages.map((m) => `
            <div class="argus-msg-row ${m.role}">
              ${m.role === 'assistant' ? `<span class="argus-msg-avatar">${Icons.sparkles(13)}</span>` : ''}
              <div style="padding:10px 13px;border-radius:12px;font-size:0.84rem;line-height:1.5;${m.role === 'user'
                ? 'background:var(--accent-primary);color:#fff;max-width:84%;'
                : 'background:var(--bg-surface);color:var(--text-primary);max-width:90%;border:1px solid var(--border-subtle);'}">
                ${m.text}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="argus-chat-prompts">
          <button type="button" class="micro-btn" data-action="ai-prompt" data-prompt="Explain this concept even simpler">Explain simpler</button>
          <button type="button" class="micro-btn" data-action="ai-prompt" data-prompt="Why does symmetry matter here?">Symmetry?</button>
          <button type="button" class="micro-btn" data-action="ai-prompt" data-prompt="What are common past-paper pitfalls?">Past-paper traps</button>
          <button type="button" class="micro-btn" data-action="ai-prompt" data-prompt="Quiz me with 1 quick question">Quiz me</button>
          <button type="button" class="micro-btn" data-action="ai-prompt" data-prompt="Give me a 20-second recap">20s recap</button>
        </div>

        <form data-action="ai-ask-form" class="argus-chat-form">
          <input type="text" class="form-input" style="padding:9px 12px;font-size:0.84rem;" name="question" placeholder="Ask Argus anything about ${mod.title}..." required />
          <button type="submit" class="btn btn-primary btn-sm" style="padding:9px 15px;">Send</button>
        </form>
      </section>
    `;

    return `
      <!-- Focused Study Header Bar -->
      <div class="study-header-bar">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;flex-wrap:wrap;">
          <button class="back-btn" style="padding-left:4px;" data-action="open-course" data-course-id="${course.id}">
            ${Icons.arrowLeft(16)} ${course.name}
          </button>
          <span style="color:var(--border-medium);">/</span>
          <span style="font-weight:600;font-size:0.95rem;color:var(--text-primary);">${mod.moduleCode}: ${mod.title}</span>
        </div>

        <div style="display:flex;align-items:center;gap:12px;flex-shrink:0;">
          <span class="tabular-nums" style="font-size:0.8125rem;font-weight:600;color:var(--text-secondary);">
            ${mod.progress}% complete
          </span>
          <button class="btn btn-primary btn-sm" data-action="start-evaluation" data-module-id="${mod.id}">
            Evaluate ${Icons.arrowRight(14)}
          </button>
        </div>
      </div>

      <!-- Adaptive Learning Pattern Bar -->
      <section class="adaptive-pattern-bar" aria-label="Adaptive Learning Pattern">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-primary-solid">${Icons.sparkles(12)} Adapted to You: ${preset}</span>
            <span class="badge badge-neutral">${meta.badge}</span>
          </div>
          <span style="font-size:0.78rem;color:var(--accent-on-soft);">${meta.reason}</span>
        </div>

        <div class="pattern-chips-row">
          ${SeedData.TEACHING_PRESETS.map((p) => `
            <button type="button" class="pattern-chip ${p === preset ? 'active' : ''}" data-action="set-learning-preset" data-preset="${p}">
              ${p}
            </button>
          `).join('')}
        </div>
      </section>

      <!-- 2-Column Layout: Adapted Lesson Left + Sider-style Argus Chatbot Right -->
      <div class="learning-grid-12">
        <div class="lesson-col">
          ${orderedCardsHtml}
        </div>

        <aside class="lesson-sidebar">
          ${permanentChatHtml}
          <button type="button" class="btn btn-primary" style="width:100%;padding:11px 18px;" data-action="start-evaluation" data-module-id="${mod.id}">
            Evaluate Module ${Icons.arrowRight(16)}
          </button>
        </aside>
      </div>
    `;
  }

  function handleAction(action, el) {
    if (action === 'toggle-alt-explain') {
      ui.altExplainOpen = !ui.altExplainOpen;
      Store.notify();
    } else if (action === 'another-example') {
      ui.exampleIdx += 1;
      Store.notify();
    } else if (action === 'reveal-micro-step') {
      ui.revealedMicroSteps += 1;
      Store.notify();
    } else if (action === 'kc-select') {
      ui.kcSelected = Number(el.dataset.index);
      Store.notify();
    } else if (action === 'toggle-hint') {
      ui.hintOpen = !ui.hintOpen;
      Store.notify();
    } else if (action === 'toggle-solution') {
      ui.solutionOpen = !ui.solutionOpen;
      Store.notify();
    } else if (action === 'set-learning-preset') {
      const nextPreset = el.dataset.preset;
      Store.updatePreference('teachingPreset', nextPreset);
      const mod = Store.getModuleById(ui.lastModuleId);
      ui.aiMessages.push({
        role: 'assistant',
        text: `Lesson restructured to <strong>${nextPreset}</strong> for <strong>${mod.title}</strong>.`,
      });
      Store.notify();
    } else if (action === 'clear-ai-chat') {
      const mod = Store.getModuleById(ui.lastModuleId);
      const preset = Store.state.student.preferences.teachingPreset || 'Example-First';
      ui.aiMessages = [
        {
          role: 'assistant',
          text: `Fresh chat ready in <strong>${preset}</strong> mode for <strong>${mod.title}</strong>. Ask any question or try a quick prompt below.`,
        },
      ];
      Store.notify();
    } else if (action === 'ai-prompt') {
      const q = el.dataset.prompt;
      ui.aiMessages.push({ role: 'user', text: q });
      ui.aiMessages.push({
        role: 'assistant',
        text: generateContextualReply(q, Store.getModuleById(ui.lastModuleId)),
      });
      Store.notify();
    }
  }

  function handleAskSubmit(questionText) {
    const mod = Store.getModuleById(ui.lastModuleId);
    ui.aiMessages.push({ role: 'user', text: questionText });
    ui.aiMessages.push({ role: 'assistant', text: generateContextualReply(questionText, mod) });
    Store.notify();
  }

  function generateContextualReply(question, mod) {
    const preset = Store.state.student.preferences.teachingPreset || 'Example-First';
    const lower = question.toLowerCase();
    if (lower.includes('simpler')) {
      return `<strong>[${preset}]</strong> Think of <strong>${mod.title}</strong> simply: count only what is trapped inside the boundary—anything outside enters and exits equally, so it cancels out.`;
    }
    if (lower.includes('quiz')) {
      return `<strong>[Quick Quiz]</strong> If you double the radius of a sphere enclosing +q, does the net electric flux increase, decrease, or stay the same? (Reply with your guess!)`;
    }
    if (lower.includes('symmetry')) {
      return `<strong>[${preset}]</strong> In <strong>${mod.title}</strong> (${mod.sourceCitation || 'Course Notes'}), symmetry lets you pull |E| outside the integral so Φ_E simplifies to E · Area.`;
    }
    if (lower.includes('pitfall') || lower.includes('past') || lower.includes('trap')) {
      return `<strong>[${preset}]</strong> Past-paper alert for <strong>${mod.title}</strong>: integrate Q_enc = ∫₀ʳ ρ(r')·4πr'² dr' instead of using total sphere volume.`;
    }
    if (lower.includes('recap') || lower.includes('20s')) {
      return `<strong>[20s Recap]</strong> 1) Pick symmetric Gaussian surface → 2) Compute Q_enc inside r → 3) Solve E·A = Q_enc/ε₀.`;
    }
    return `<strong>[${preset}]</strong> For <strong>${mod.title}</strong>: verify the governing invariant (${(mod.objectives && mod.objectives[0]) || mod.title}) and check boundary limits at the end.`;
  }

  return { render, handleAction, handleAskSubmit };
})();
