window.Aethermind = window.Aethermind || {};
window.Aethermind.Components = window.Aethermind.Components || {};

window.Aethermind.Components.UploadModal = (function () {
  const { Icons, Store } = window.Aethermind;

  const ui = {
    phase: 'input', // 'input' | 'processing' | 'preview'
    mode: 'existing', // 'existing' | 'new'
    selectedCourseId: 'phys202',
    resourceType: 'Teacher Sheet (High Priority)',
    newCourseName: '',
    newCourseCode: '',
    newCourseExamDate: 'Dec 20, 2026',
    newCourseColor: '#234F34',
    files: [],
    pastedText: '',
    processStep: 0,
    generatedModules: [],
    wasOpen: false,
  };

  const STEPS = [
    '1. Uploading',
    '2. Extracting',
    '3. Topics',
    '4. Modules',
    '5. Pathway',
  ];

  const RESOURCE_TYPES = [
    'Teacher Sheet (High Priority)',
    'Class Notes / Handwritten Scan',
    'Past Exam Paper',
    'PDF Slides / Textbook',
  ];

  function syncOpenState() {
    if (Store.state.uploadModalOpen && !ui.wasOpen) {
      ui.wasOpen = true;
      ui.phase = 'input';
      ui.mode = 'existing';
      ui.selectedCourseId = Store.state.uploadTargetCourseId || Store.state.courses[0].id;
      ui.resourceType = 'Teacher Sheet (High Priority)';
      ui.files = [
        { name: 'Capacitors_Sheet.pdf', kind: 'PDF', size: '2.4 MB' },
        { name: 'Handwritten_Notes.jpg', kind: 'Handwritten', size: '1.6 MB' },
      ];
      ui.pastedText = '';
      ui.processStep = 0;
    } else if (!Store.state.uploadModalOpen) {
      ui.wasOpen = false;
    }
  }

  function buildPreview() {
    const courseName = ui.mode === 'new'
      ? (ui.newCourseName.trim() || 'Organic Chemistry I')
      : Store.getCourseById(ui.selectedCourseId).name;

    return [
      {
        selected: true,
        title: `${courseName}: Electric Potential & Capacitors`,
        description: 'Capacitance C = Q/V, energy density, series & parallel combinations.',
        estimatedMinutes: 50,
        objectives: ['Compute equivalent capacitance', 'Analyze energy density in fields'],
      },
      {
        selected: true,
        title: `${courseName}: Dielectrics & Boundary Conditions`,
        description: 'Dielectric constant κ, bound surface charge, and teacher-sheet priority updates.',
        estimatedMinutes: 45,
        objectives: ['Compare fixed-Q vs fixed-V dielectric insertion'],
      },
    ];
  }

  function startProcessing() {
    ui.phase = 'processing';
    ui.processStep = 0;
    Store.notify();

    let step = 0;
    const timer = setInterval(() => {
      step += 1;
      ui.processStep = step;
      if (step >= STEPS.length) {
        clearInterval(timer);
        setTimeout(() => {
          ui.generatedModules = buildPreview();
          ui.phase = 'preview';
          Store.notify();
        }, 280);
      } else {
        Store.notify();
      }
    }, 360);
  }

  function render() {
    syncOpenState();
    if (!Store.state.uploadModalOpen) return '';

    const { courses } = Store.state;

    const stepsBarHtml = `
      <section class="card" style="padding:18px;display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <h3 style="font-size:1rem;font-weight:600;">Processing Pathway</h3>
          <span class="badge ${ui.phase === 'preview' ? 'badge-success' : ui.phase === 'processing' ? 'badge-pink' : 'badge-neutral'}">
            ${ui.phase === 'preview' ? 'Preview Ready' : ui.phase === 'processing' ? 'Processing...' : 'Ready'}
          </span>
        </div>
        <div class="steps-5-grid">
          ${STEPS.map((lbl, idx) => {
            const done = ui.phase === 'preview' || (ui.phase === 'processing' && idx < ui.processStep);
            const active = ui.phase === 'processing' && idx === ui.processStep;
            return `
              <div class="step-5-tile ${done ? 'done' : active ? 'active' : ''}">
                ${done ? Icons.checkCircle(14) : Icons.sparkles(14)}
                <span>${lbl}</span>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;

    let bodyHtml = '';

    if (ui.phase === 'input' || ui.phase === 'processing') {
      bodyHtml = `
        <section class="card" style="padding:20px;display:flex;flex-direction:column;gap:16px;">
          <div class="split-2" style="gap:14px;">
            <div style="display:flex;flex-direction:column;gap:6px;">
              <label style="font-size:0.78rem;font-weight:600;color:var(--text-primary);">Course</label>
              <select class="form-input" data-action="upload-course-select">
                ${courses.map((c) => `<option value="${c.id}" ${ui.mode === 'existing' && c.id === ui.selectedCourseId ? 'selected' : ''}>${c.name} (${c.code})</option>`).join('')}
                <option value="__new__" ${ui.mode === 'new' ? 'selected' : ''}>+ Create New Course</option>
              </select>
            </div>

            <div style="display:flex;flex-direction:column;gap:6px;">
              <label style="font-size:0.78rem;font-weight:600;color:var(--text-primary);">Resource Type</label>
              <select class="form-input" data-action="upload-type-select">
                ${RESOURCE_TYPES.map((t) => `<option ${ui.resourceType === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
          </div>

          ${ui.mode === 'new' ? `
            <div class="upload-new-grid">
              <div>
                <label style="font-size:0.72rem;font-weight:600;color:var(--text-secondary);">New Course Name</label>
                <input type="text" class="form-input" data-action="upload-new-name" value="${ui.newCourseName}" placeholder="e.g. Organic Chemistry I" />
              </div>
              <div>
                <label style="font-size:0.72rem;font-weight:600;color:var(--text-secondary);">Course Code</label>
                <input type="text" class="form-input mono" data-action="upload-new-code" value="${ui.newCourseCode}" placeholder="CHEM 210" />
              </div>
            </div>
          ` : ''}

          <label class="dropzone">
            <input type="file" multiple accept=".pdf,.ppt,.pptx,.png,.jpg,.jpeg,.txt" style="display:none;" data-action="upload-file-input" />
            <div style="width:44px;height:44px;border-radius:50%;background:var(--accent-soft);color:var(--accent-primary);display:grid;place-items:center;margin:0 auto 10px;">
              ${Icons.upload(20)}
            </div>
            <div style="font-weight:600;font-size:0.95rem;">Drop PDFs, slides, images, or handwritten notes</div>
            <div style="font-size:0.78rem;color:var(--text-secondary);margin-top:3px;">
              Teacher sheets automatically take priority when updating modules; conflicts are flagged, never overwritten.
            </div>
            <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:12px;">
              ${ui.files.map((f, idx) => `
                <span class="mono" style="display:inline-flex;align-items:center;gap:6px;font-size:0.72rem;padding:4px 10px;border-radius:999px;background:var(--bg-surface);border:1px solid var(--border-subtle);">
                  ${f.name}
                  <button type="button" style="border:none;background:none;padding:0;color:var(--text-muted);display:inline-flex;" data-action="remove-upload-file" data-index="${idx}">${Icons.x(12)}</button>
                </span>
              `).join('')}
            </div>
          </label>

          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <span style="font-size:0.74rem;color:var(--text-secondary);">Quick-attach:</span>
            <button type="button" class="btn btn-secondary btn-sm" data-action="attach-sample" data-name="Past_Paper_2025.pdf" data-kind="PDF">+ Past Exam PDF</button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="attach-sample" data-name="Lecture_Slides_Ch7.pptx" data-kind="Slides">+ Lecture Slides</button>
          </div>

          <textarea class="form-input" rows="2" data-action="upload-paste-text" placeholder="Or paste lecture notes / problem sheet text here...">${ui.pastedText}</textarea>
        </section>

        ${stepsBarHtml}

        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" data-action="close-upload">Cancel</button>
          <button type="button" class="btn btn-primary" data-action="start-upload-process" ${ui.phase === 'processing' ? 'disabled' : ''}>
            ${Icons.sparkles(15)} ${ui.phase === 'processing' ? 'Processing...' : 'Analyze & Generate Modules'}
          </button>
        </div>
      `;
    } else if (ui.phase === 'preview') {
      const totalMin = ui.generatedModules.filter((m) => m.selected).reduce((a, m) => a + m.estimatedMinutes, 0);
      bodyHtml = `
        ${stepsBarHtml}

        <section class="card" style="padding:20px;display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <h3 style="font-size:1.1rem;font-weight:600;">Generated Module Preview</h3>
              <p style="font-size:0.8rem;color:var(--text-secondary);">
                Unchanged concept mastery is preserved; new modules are versioned cleanly.
              </p>
            </div>
            <span class="mono" style="font-size:0.75rem;font-weight:600;color:var(--accent-primary);">${ui.generatedModules.filter((m) => m.selected).length} modules · ~${totalMin} min</span>
          </div>

          <div class="split-2" style="gap:12px;">
            ${ui.generatedModules.map((gm, idx) => `
              <article style="background:var(--bg-subtle);border:1px solid ${gm.selected ? 'var(--accent-primary)' : 'var(--border-subtle)'};border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <span class="mono" style="font-size:0.72rem;font-weight:600;color:var(--accent-primary);">Versioned · ${gm.estimatedMinutes} min</span>
                  <input type="checkbox" ${gm.selected ? 'checked' : ''} data-action="toggle-gen-mod" data-index="${idx}" style="accent-color:var(--accent-primary);" />
                </div>
                <input type="text" class="form-input" style="font-weight:600;background:var(--bg-surface);" value="${gm.title}" data-action="edit-gen-title" data-index="${idx}" />
                <p style="font-size:0.78rem;color:var(--text-secondary);">${gm.description}</p>
              </article>
            `).join('')}
          </div>

          <div style="display:flex;justify-content:flex-end;gap:10px;padding-top:10px;border-top:1px solid var(--border-subtle);flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" data-action="upload-back-input">Discard</button>
            <button type="button" class="btn btn-primary" data-action="accept-upload-modules">
              Accept &amp; Update Pathway ${Icons.check(15)}
            </button>
          </div>
        </section>
      `;
    }

    return `
      <div class="modal-backdrop" data-action="close-upload">
        <div class="modal-card">
          <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid var(--border-subtle);">
            <button type="button" class="btn btn-ghost btn-sm" style="padding-left:0;" data-action="close-upload">
              ${Icons.x(16)} Cancel
            </button>
            <span style="font-weight:600;font-size:1rem;">Add Course Resource</span>
            <span style="width:60px;"></span>
          </div>
          ${bodyHtml}
        </div>
      </div>
    `;
  }

  function handleAction(action, el) {
    if (action === 'close-upload') {
      Store.closeUploadModal();
    } else if (action === 'attach-sample') {
      ui.files.push({ name: el.dataset.name, kind: el.dataset.kind, size: '2.0 MB' });
      Store.notify();
    } else if (action === 'remove-upload-file') {
      ui.files.splice(Number(el.dataset.index), 1);
      Store.notify();
    } else if (action === 'start-upload-process') {
      if (!ui.files.length && !ui.pastedText.trim()) {
        Store.showToast('Please attach a file or paste study notes first');
        return;
      }
      startProcessing();
    } else if (action === 'upload-back-input') {
      ui.phase = 'input';
      Store.notify();
    } else if (action === 'toggle-gen-mod') {
      const idx = Number(el.dataset.index);
      ui.generatedModules[idx].selected = !ui.generatedModules[idx].selected;
      Store.notify();
    } else if (action === 'accept-upload-modules') {
      const chosen = ui.generatedModules.filter((m) => m.selected);
      if (!chosen.length) {
        Store.showToast('Select at least one module to add');
        return;
      }
      Store.addUploadedModules({
        mode: ui.mode,
        courseId: ui.selectedCourseId,
        newCourse: ui.mode === 'new' ? {
          name: ui.newCourseName || 'Organic Chemistry I',
          code: ui.newCourseCode || 'CHEM 210',
          examDateLabel: ui.newCourseExamDate,
          color: ui.newCourseColor,
        } : null,
        resourceType: ui.resourceType,
        generatedModules: chosen,
        resourceCount: Math.max(1, ui.files.length + (ui.pastedText.trim() ? 1 : 0)),
      });
    }
  }

  function handleInputChange(action, el) {
    if (action === 'upload-course-select') {
      if (el.value === '__new__') {
        ui.mode = 'new';
      } else {
        ui.mode = 'existing';
        ui.selectedCourseId = el.value;
      }
      Store.notify();
    } else if (action === 'upload-type-select') {
      ui.resourceType = el.value;
    } else if (action === 'upload-new-name') {
      ui.newCourseName = el.value;
    } else if (action === 'upload-new-code') {
      ui.newCourseCode = el.value;
    } else if (action === 'upload-paste-text') {
      ui.pastedText = el.value;
    } else if (action === 'edit-gen-title') {
      ui.generatedModules[Number(el.dataset.index)].title = el.value;
    } else if (action === 'upload-file-input' && el.files && el.files.length) {
      Array.from(el.files).forEach((f) => {
        const ext = f.name.split('.').pop().toLowerCase();
        const kind = ext === 'pdf' ? 'PDF' : ext.includes('ppt') ? 'Slides' : ['png', 'jpg', 'jpeg'].includes(ext) ? 'Handwritten' : 'Notes';
        ui.files.push({ name: f.name, kind, size: Math.max(0.2, (f.size / (1024 * 1024))).toFixed(1) + ' MB' });
      });
      Store.notify();
    }
  }

  return { render, handleAction, handleInputChange };
})();
