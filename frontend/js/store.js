window.Aethermind = window.Aethermind || {};

window.Aethermind.Store = (function () {
  const { SeedData } = window.Aethermind;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  const urlParams = new URLSearchParams(window.location.search);
  const initialScreen = urlParams.get('screen') || 'dashboard';
  const hideWelcome = urlParams.get('preview') === '1';

  const state = {
    route: {
      screen: initialScreen,
      courseId: urlParams.get('courseId') || 'phys202',
      moduleId: urlParams.get('moduleId') || 'phys-m6',
    },
    history: [],
    student: clone(SeedData.student),
    courses: clone(SeedData.courses),
    modules: clone(SeedData.modules),
    analytics: clone(SeedData.analytics),
    notifications: clone(SeedData.notifications),
    dashboardViewMode: 'cards', // 'cards' | 'focus'
    pathwayShowAll: false,
    pinnedModuleIds: [],
    skippedModuleIds: [],
    currentModuleId: 'phys-m6',
    recommendedNextModuleId: 'math101-m5',
    savedRevisionConcepts: [
      { id: 'rev-1', title: 'Non-Uniform Radial Density ρ(r)', courseCode: 'PHYS 202', moduleId: 'phys-m6', savedAt: 'Today' },
      { id: 'rev-2', title: 'Definite Integral du Bounds', courseCode: 'MATH 101', moduleId: 'math101-m5', savedAt: 'Yesterday' },
    ],
    understoodSections: {},
    lastEvaluationResult: null,
    uploadModalOpen: false,
    uploadTargetCourseId: null,
    welcomeNoticeOpen: !hideWelcome,
    notificationsOpen: false,
    toastMessage: null,
  };

  const listeners = new Set();

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function notify() {
    listeners.forEach((fn) => fn(state));
  }

  let toastTimer = null;
  function showToast(msg) {
    state.toastMessage = msg;
    notify();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      state.toastMessage = null;
      notify();
    }, 3200);
  }

  function navigate(screen, params = {}, pushHistory = true) {
    if (pushHistory) {
      state.history.push(clone(state.route));
    }
    state.route = {
      screen,
      courseId: params.courseId !== undefined ? params.courseId : state.route.courseId,
      moduleId: params.moduleId !== undefined ? params.moduleId : state.route.moduleId,
    };
    state.notificationsOpen = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify();
  }

  function goBack(fallbackScreen = 'dashboard') {
    if (state.history.length > 0) {
      state.history.pop();
      // Actually restore popped route
    }
    navigate(fallbackScreen, {}, false);
  }

  // Proper history back
  function popHistory(fallbackScreen = 'dashboard') {
    if (state.history.length > 0) {
      state.route = state.history.pop();
      state.notificationsOpen = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify();
    } else {
      navigate(fallbackScreen, {}, false);
    }
  }

  function getCourseById(courseId) {
    return state.courses.find((c) => c.id === courseId) || state.courses[0];
  }

  function getModuleById(moduleId) {
    return state.modules.find((m) => m.id === moduleId) || state.modules[0];
  }

  function getCourseModules(courseId) {
    return state.modules
      .filter((m) => m.courseId === courseId)
      .sort((a, b) => a.orderInCourse - b.orderInCourse);
  }

  function getCourseStats(courseId) {
    const course = getCourseById(courseId);
    const mods = getCourseModules(courseId);
    const totalModules = mods.length || 1;
    const completedModules = mods.filter((m) => m.status === 'completed').length;
    const progress = Math.round(mods.reduce((acc, m) => acc + m.progress, 0) / totalModules);
    const mastery = Math.round(mods.reduce((acc, m) => acc + m.mastery, 0) / totalModules);

    const remainingMinutes = mods
      .filter((m) => m.status !== 'completed')
      .reduce((acc, m) => acc + Math.round(m.estimatedMinutes * (1 - m.progress / 100)), 0);

    const paceDelta = course.currentPaceMinPerDay - course.requiredPaceMinPerDay;
    const paceRatio = course.requiredPaceMinPerDay > 0
      ? course.currentPaceMinPerDay / course.requiredPaceMinPerDay
      : 1;

    let verdict = 'On Track';
    let verdictTone = 'success';
    let verdictFix = 'Keep current cadence';
    if (paceRatio < 0.72) {
      verdict = 'At Risk';
      verdictTone = 'danger';
      verdictFix = `Add ${Math.abs(paceDelta)} min/day`;
    } else if (paceRatio < 0.95) {
      verdict = 'Off Track';
      verdictTone = 'warning';
      verdictFix = `Add ${Math.abs(paceDelta)} min/day`;
    }

    const examReadiness = Math.min(
      96,
      Math.max(42, Math.round(mastery * 0.62 + progress * 0.28 + Math.min(paceRatio, 1.1) * 10))
    );

    const estimatedDaysNeeded = Math.max(1, Math.ceil(remainingMinutes / Math.max(15, course.currentPaceMinPerDay)) + 4);

    return {
      totalModules,
      completedModules,
      progress,
      mastery,
      remainingMinutes,
      paceDelta,
      paceRatio,
      verdict,
      verdictTone,
      verdictFix,
      examReadiness,
      estimatedDaysNeeded,
    };
  }

  function getOverallMastery() {
    if (!state.modules.length) return state.student.overallMasterySeed;
    return Math.round(state.modules.reduce((acc, m) => acc + m.mastery, 0) / state.modules.length);
  }

  function getUnifiedPathway() {
    const pinnedSet = new Set(state.pinnedModuleIds);
    const skippedSet = new Set(state.skippedModuleIds);

    const active = state.modules.filter((m) => m.status !== 'completed' && !skippedSet.has(m.id));
    const completed = state.modules.filter((m) => m.status === 'completed');
    const skipped = state.modules.filter((m) => m.status !== 'completed' && skippedSet.has(m.id));

    active.sort((a, b) => {
      const aPin = pinnedSet.has(a.id) ? 1 : 0;
      const bPin = pinnedSet.has(b.id) ? 1 : 0;
      if (aPin !== bPin) return bPin - aPin;
      if (a.id === state.currentModuleId) return -1;
      if (b.id === state.currentModuleId) return 1;
      if (a.id === state.recommendedNextModuleId) return -1;
      if (b.id === state.recommendedNextModuleId) return 1;
      return a.pathwayRank - b.pathwayRank;
    });

    completed.sort((a, b) => a.pathwayRank - b.pathwayRank);

    return {
      active,
      completed,
      skipped,
      all: [...active, ...completed, ...skipped],
    };
  }

  function toggleDashboardViewMode() {
    state.dashboardViewMode = state.dashboardViewMode === 'cards' ? 'focus' : 'cards';
    notify();
  }

  function togglePathwayShowAll() {
    state.pathwayShowAll = !state.pathwayShowAll;
    notify();
  }

  function togglePinModule(moduleId) {
    const idx = state.pinnedModuleIds.indexOf(moduleId);
    if (idx >= 0) {
      state.pinnedModuleIds.splice(idx, 1);
      showToast('Unpinned from top of timeline');
    } else {
      state.pinnedModuleIds.unshift(moduleId);
      state.skippedModuleIds = state.skippedModuleIds.filter((id) => id !== moduleId);
      showToast('Pinned to top of Today\'s Study Timeline');
    }
    notify();
  }

  function toggleSkipModule(moduleId) {
    const idx = state.skippedModuleIds.indexOf(moduleId);
    if (idx >= 0) {
      state.skippedModuleIds.splice(idx, 1);
      showToast('Restored to Today\'s Study Timeline');
    } else {
      state.skippedModuleIds.push(moduleId);
      state.pinnedModuleIds = state.pinnedModuleIds.filter((id) => id !== moduleId);
      showToast('Snoozed to later in queue · Timeline re-packed');
    }
    notify();
  }

  function markSectionUnderstood(moduleId, sectionKey) {
    if (!state.understoodSections[moduleId]) {
      state.understoodSections[moduleId] = {};
    }
    const already = !!state.understoodSections[moduleId][sectionKey];
    state.understoodSections[moduleId][sectionKey] = !already;

    const mod = getModuleById(moduleId);
    if (mod) {
      if (mod.status !== 'completed') {
        mod.progress = Math.min(96, Math.max(15, already ? mod.progress - 10 : mod.progress + 10));
      }
      if (mod.status === 'not_started') {
        mod.status = 'in_progress';
      }
      if (!already) {
        mod.mastery = Math.min(96, mod.mastery + 3);
      }
    }
    showToast(!already ? 'Marked Understood · Mastery updated' : 'Unmarked');
    notify();
  }

  function toggleSaveConcept(title, courseCode, moduleId) {
    const idx = state.savedRevisionConcepts.findIndex((c) => c.title === title && c.moduleId === moduleId);
    if (idx >= 0) {
      state.savedRevisionConcepts.splice(idx, 1);
      showToast('Removed from revision list');
    } else {
      state.savedRevisionConcepts.unshift({
        id: 'rev-' + Date.now(),
        title,
        courseCode,
        moduleId,
        savedAt: 'Just now',
      });
      showToast('Saved for spaced revision');
    }
    notify();
  }

  function isConceptSaved(title, moduleId) {
    return state.savedRevisionConcepts.some((c) => c.title === title && c.moduleId === moduleId);
  }

  function submitEvaluation(moduleId, answers) {
    const mod = getModuleById(moduleId);
    const course = getCourseById(mod.courseId);
    const content = SeedData.getModuleContent(mod, course);
    const questions = content.evaluation;

    let earnedPoints = 0;
    const breakdown = questions.map((q) => {
      const userAns = answers[q.id];
      let correct = false;
      let partial = false;
      let userDisplay = '';
      let expectedDisplay = '';

      if (q.type === 'mcq') {
        correct = userAns === q.correctIndex;
        userDisplay = userAns !== undefined && userAns !== null ? q.options[userAns] : 'No answer selected';
        expectedDisplay = q.options[q.correctIndex];
        if (correct) earnedPoints += 1;
      } else if (q.type === 'written') {
        const text = (userAns || '').trim();
        userDisplay = text || 'No written response provided';
        expectedDisplay = q.sampleAnswer;
        const lower = text.toLowerCase();
        const matched = (q.keywords || []).filter((kw) => lower.includes(kw)).length;
        if (text.length >= 20 && matched >= 2) {
          correct = true;
          earnedPoints += 1;
        } else if (text.length >= 10 && matched >= 1) {
          partial = true;
          earnedPoints += 0.6;
        }
      } else if (q.type === 'problem') {
        const num = parseFloat(userAns);
        userDisplay = isNaN(num) ? 'No numeric answer' : `${num} ${q.unit || ''}`.trim();
        expectedDisplay = `${q.expectedNumeric} ${q.unit || ''}`.trim();
        if (!isNaN(num) && Math.abs(num - q.expectedNumeric) <= (q.tolerance || 1)) {
          correct = true;
          earnedPoints += 1;
        }
      }

      return {
        id: q.id,
        type: q.type,
        sourceTag: q.sourceTag || 'Uploaded Material',
        concept: q.concept,
        prompt: q.prompt,
        correct,
        partial,
        userDisplay,
        expectedDisplay,
        explanation: q.explanation,
      };
    });

    const totalScore = Math.round((earnedPoints / questions.length) * 100);
    const prevMastery = mod.mastery;
    const masteryGain = totalScore >= 75 ? 24 : totalScore >= 50 ? 14 : 8;
    const newMastery = Math.min(97, Math.max(prevMastery + masteryGain, Math.round((prevMastery + totalScore) / 2)));

    mod.mastery = newMastery;
    mod.progress = 100;
    mod.status = totalScore >= 70 ? 'completed' : 'revision_needed';
    mod.recommendedAction = totalScore >= 70 ? 'Completed · Scheduled for review' : 'Retry weak concepts';

    state.student.todayMinutes = Math.min(120, state.student.todayMinutes + 20);
    state.student.totalStudyHours = +(state.student.totalStudyHours + 0.4).toFixed(1);
    state.student.completedModulesTotal += totalScore >= 70 ? 1 : 0;

    const conceptPerf = breakdown.map((b) => ({
      concept: b.concept,
      score: b.correct ? 100 : b.partial ? 65 : 50,
      needsRevision: !b.correct,
      tip: b.explanation,
    }));

    const weakConcepts = conceptPerf.filter((c) => c.needsRevision);

    const remaining = state.modules
      .filter((m) => m.id !== mod.id && m.status !== 'completed')
      .sort((a, b) => a.pathwayRank - b.pathwayRank);

    const nextMod = remaining[0] || state.modules[0];
    if (nextMod) {
      state.currentModuleId = nextMod.id;
      if (remaining[1]) {
        state.recommendedNextModuleId = remaining[1].id;
      }
    }

    state.lastEvaluationResult = {
      moduleId: mod.id,
      moduleCode: mod.moduleCode,
      moduleTitle: mod.title,
      courseId: course.id,
      courseName: course.name,
      courseCode: course.code,
      totalScore,
      earnedPoints: +earnedPoints.toFixed(1),
      totalQuestions: questions.length,
      prevMastery,
      newMastery,
      gain: newMastery - prevMastery,
      breakdown,
      conceptPerf,
      weakConcepts,
      recommendedNextModuleId: nextMod ? nextMod.id : null,
    };

    navigate('results', { courseId: course.id, moduleId: mod.id });
  }

  function openUploadModal(targetCourseId = null) {
    state.uploadTargetCourseId = targetCourseId;
    state.uploadModalOpen = true;
    notify();
  }

  function closeUploadModal() {
    state.uploadModalOpen = false;
    notify();
  }

  function dismissWelcomeNotice() {
    state.welcomeNoticeOpen = false;
    notify();
  }

  function addUploadedModules({ mode, courseId, newCourse, resourceType, generatedModules, resourceCount }) {
    let targetCourseId = courseId;

    if (mode === 'new' && newCourse) {
      const id = 'course-' + Date.now();
      targetCourseId = id;
      state.courses.push({
        id,
        code: (newCourse.code || 'CHEM 210').toUpperCase(),
        name: newCourse.name || 'Organic Chemistry I',
        subtitle: 'Generated from uploaded materials',
        description: `Structured from ${resourceCount} uploaded ${resourceType.toLowerCase()} resource(s).`,
        color: newCourse.color || '#234F34',
        instructor: resourceType,
        credits: 3,
        nextExamDate: newCourse.examDateLabel || 'Dec 20, 2026',
        nextExamShort: (newCourse.examDateLabel || 'Dec 20').replace(', 2026', ''),
        daysUntilExam: 17,
        examName: 'Upcoming Course Exam',
        currentPaceMinPerDay: 40,
        requiredPaceMinPerDay: 40,
        estimatedCompletionDate: 'Dec 16, 2026',
        conceptsMastered: 0,
        totalConcepts: generatedModules.length * 4,
        targetReadiness: 85,
        resourcesCount: resourceCount,
        sparkline: [25, 30, 35, 40, 44, 48],
      });
    } else {
      const existing = getCourseById(targetCourseId);
      if (existing) {
        existing.resourcesCount += resourceCount;
        existing.totalConcepts += generatedModules.length * 3;
      }
    }

    const existingMods = getCourseModules(targetCourseId);
    let nextOrder = existingMods.length + 1;

    generatedModules.forEach((gm, idx) => {
      const newId = 'mod-' + Date.now() + '-' + idx;
      state.modules.push({
        id: newId,
        courseId: targetCourseId,
        moduleCode: `Module 0${nextOrder}`,
        orderInCourse: nextOrder++,
        title: gm.title,
        description: gm.description,
        estimatedMinutes: gm.estimatedMinutes,
        mastery: 30,
        progress: 0,
        status: 'not_started',
        priority: resourceType.includes('Teacher') || resourceType.includes('Past') ? 'High' : 'Medium',
        pathwayRank: idx === 0 ? 2.2 : 5.2 + idx,
        recommendedAction: 'Start new versioned module',
        adaptiveReason: `Why: ${resourceType} priority · Unchanged concept mastery preserved`,
        sourceCitation: `Cited: ${resourceType} (v1.1)`,
        prerequisites: existingMods.length ? [existingMods[existingMods.length - 1].title] : [],
        objectives: gm.objectives,
      });
      if (idx === 0) {
        state.recommendedNextModuleId = newId;
      }
    });

    state.uploadModalOpen = false;
    showToast(`Added ${generatedModules.length} versioned modules · Pathway updated`);
    notify();
  }

  function updatePreference(key, val) {
    state.student.preferences[key] = val;
    showToast(`Teaching preset updated: ${val}`);
    notify();
  }

  function toggleNotifications() {
    state.notificationsOpen = !state.notificationsOpen;
    notify();
  }

  return {
    state,
    subscribe,
    notify,
    navigate,
    goBack: popHistory,
    getCourseById,
    getModuleById,
    getCourseModules,
    getCourseStats,
    getOverallMastery,
    getUnifiedPathway,
    toggleDashboardViewMode,
    togglePathwayShowAll,
    togglePinModule,
    toggleSkipModule,
    markSectionUnderstood,
    toggleSaveConcept,
    isConceptSaved,
    submitEvaluation,
    openUploadModal,
    closeUploadModal,
    dismissWelcomeNotice,
    addUploadedModules,
    updatePreference,
    toggleNotifications,
    showToast,
  };
})();
