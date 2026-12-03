window.Aethermind = window.Aethermind || {};

window.Aethermind.Charts = (function () {
  function ringProgress(percent, size = 44, stroke = 4.5, color = '#46785A', showLabel = true) {
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const offset = circ - (Math.max(0, Math.min(100, percent)) / 100) * circ;
    return `
      <div style="position:relative;width:${size}px;height:${size}px;flex-shrink:0;display:grid;place-items:center;">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg);">
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#EDE9E2" stroke-width="${stroke}" />
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
            stroke-dasharray="${circ}" stroke-dashoffset="${offset}" />
        </svg>
        ${showLabel ? `<span class="tabular-nums" style="position:absolute;font-size:0.68rem;font-weight:700;color:var(--text-primary);">${percent}%</span>` : ''}
      </div>
    `;
  }

  function masteryTrendChart(points) {
    const w = 500;
    const h = 116;
    const padX = 12;
    const plotW = w - padX * 2;
    const toXY = (val, i) => {
      const x = padX + (i / (points.length - 1)) * plotW;
      const y = h - 10 - ((val - 40) / 60) * (h - 22);
      return [x, y];
    };
    const mPts = points.map((p, i) => toXY(p.mastery, i));
    const qPts = points.map((p, i) => toXY(p.quiz, i));
    const poly = (pts) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const lastM = mPts[mPts.length - 1];

    return `
      <svg viewBox="0 0 ${w} ${h}" width="100%" style="height:120px;overflow:visible;" aria-label="Mastery and quiz accuracy trend chart">
        <line x1="0" y1="26" x2="${w}" y2="26" stroke="#DED9D0" stroke-dasharray="4 4" />
        <line x1="0" y1="68" x2="${w}" y2="68" stroke="#DED9D0" stroke-dasharray="4 4" />
        <polyline fill="none" stroke="#8E4754" stroke-width="2.2" stroke-dasharray="5 3" stroke-linecap="round" points="${poly(qPts)}" />
        <polyline fill="none" stroke="#46785A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${poly(mPts)}" />
        <circle cx="${lastM[0].toFixed(1)}" cy="${lastM[1].toFixed(1)}" r="4.5" fill="#46785A" />
      </svg>
    `;
  }

  function conceptDiagram(svgType, color = '#46785A') {
    if (svgType === 'gauss') {
      return `
        <svg viewBox="0 0 480 140" width="100%" style="max-height:150px;background:#F4F1EC;border:1px solid #DED9D0;border-radius:12px;">
          <circle cx="135" cy="70" r="42" fill="rgba(70,120,90,0.12)" stroke="#46785A" stroke-width="2" stroke-dasharray="5 4" />
          <circle cx="135" cy="70" r="9" fill="#46785A" />
          <text x="135" y="74" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">+q</text>
          <line x1="148" y1="70" x2="196" y2="70" stroke="#336E7B" stroke-width="2" />
          <polygon points="196,70 188,66 188,74" fill="#336E7B" />
          <line x1="135" y1="57" x2="135" y2="14" stroke="#336E7B" stroke-width="2" />
          <polygon points="135,14 131,22 139,22" fill="#336E7B" />
          <line x1="122" y1="70" x2="74" y2="70" stroke="#336E7B" stroke-width="2" />
          <polygon points="74,70 82,66 82,74" fill="#336E7B" />
          <line x1="135" y1="83" x2="135" y2="126" stroke="#336E7B" stroke-width="2" />
          <polygon points="135,126 131,118 139,118" fill="#336E7B" />
          <text x="224" y="48" font-size="12" font-weight="700" fill="#1C1E1B">Gaussian Surface Symmetry</text>
          <text x="224" y="68" font-size="10.5" fill="#484C46">E is radial &amp; uniform across sphere r:</text>
          <text x="224" y="90" font-size="11.5" font-family="Red Hat Mono, monospace" font-weight="600" fill="#46785A">Φ_E = E · (4πr²) = Q_enc / ε₀</text>
          <text x="224" y="110" font-size="10" fill="#6F756D">Doubling r leaves Q_enc / ε₀ unchanged</text>
        </svg>
      `;
    }
    return `
      <svg viewBox="0 0 480 112" width="100%" style="max-height:122px;background:#F4F1EC;border:1px solid #DED9D0;border-radius:12px;">
        <rect x="28" y="30" width="120" height="50" rx="10" fill="#FFFFFF" stroke="${color}" stroke-width="1.5" />
        <text x="88" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="#1C1E1B">1. Source Grounding</text>
        <text x="88" y="68" text-anchor="middle" font-size="9.5" fill="#484C46">Teacher Sheet / Notes</text>
        <line x1="150" y1="55" x2="176" y2="55" stroke="${color}" stroke-width="1.8" />
        <polygon points="176,55 169,51 169,59" fill="${color}" />
        <rect x="178" y="30" width="120" height="50" rx="10" fill="#FFFFFF" stroke="${color}" stroke-width="1.5" />
        <text x="238" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="#1C1E1B">2. Core Rule</text>
        <text x="238" y="68" text-anchor="middle" font-size="9.5" fill="#484C46">Worked Example</text>
        <line x1="300" y1="55" x2="326" y2="55" stroke="${color}" stroke-width="1.8" />
        <polygon points="326,55 319,51 319,59" fill="${color}" />
        <rect x="328" y="30" width="120" height="50" rx="10" fill="#D8EDE0" stroke="#46785A" stroke-width="1.5" />
        <text x="388" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="#1B422B">3. Verify Mastery</text>
        <text x="388" y="68" text-anchor="middle" font-size="9.5" fill="#46785A">MCQ + Explainer</text>
      </svg>
    `;
  }

  // CS-Style Module Cross-Matching & Prerequisite Graph (Non-coordinate DAG/Network)
  function moduleDependencyGraph(modules, courses, selectedId) {
    const courseById = {};
    courses.forEach((c) => { courseById[c.id] = c; });

    // Arrange modules in an organic CS network layout by course clusters & topological depth
    // Compute node positions dynamically so ANY newly uploaded modules are included automatically
    const maxCols = Math.max(4, ...courses.map((c) => modules.filter((m) => m.courseId === c.id).length));
    const nodeW = 166;
    const nodeH = 54;
    const colGap = 46;
    const rowGap = 52;
    const padL = 24;
    const padT = 28;

    const svgW = Math.max(880, padL * 2 + maxCols * nodeW + (maxCols - 1) * colGap);
    const svgH = Math.max(420, padT * 2 + courses.length * nodeH + (courses.length - 1) * rowGap);

    const nodePos = {};
    const modByTitle = {};
    modules.forEach((m) => { modByTitle[m.title] = m; });

    courses.forEach((course, rowIdx) => {
      const cMods = modules
        .filter((m) => m.courseId === course.id)
        .sort((a, b) => a.orderInCourse - b.orderInCourse);
      // Slight horizontal stagger on alternate rows so it feels like a genuine CS graph network
      const staggerX = (rowIdx % 2 === 1) ? 36 : 0;
      cMods.forEach((m, colIdx) => {
        const x = padL + staggerX + colIdx * (nodeW + colGap);
        const y = padT + rowIdx * (nodeH + rowGap) + (colIdx % 2 === 1 ? 10 : -4);
        nodePos[m.id] = {
          x,
          y,
          cx: x + nodeW / 2,
          cy: y + nodeH / 2,
          mod: m,
          course,
        };
      });
    });

    // Build Edges: 1) Intra-course prerequisite edges (solid arrows), 2) Cross-course concept links (dashed curves)
    const edges = [];

    // 1. Prerequisite edges from mod.prerequisites
    modules.forEach((m) => {
      (m.prerequisites || []).forEach((preTitle) => {
        const src = modByTitle[preTitle];
        if (src && nodePos[src.id] && nodePos[m.id]) {
          edges.push({
            from: src.id,
            to: m.id,
            kind: 'prereq',
            label: 'Prereq',
          });
        }
      });
    });

    // 2. Cross-course conceptual matching edges (CS-style cross-topic links)
    const crossLinks = [
      { from: 'phys-m5', to: 'math210-m7', label: 'Vector Superposition' },
      { from: 'math101-m5', to: 'phys-m6', label: 'Surface & u-Integrals' },
      { from: 'math101-m6', to: 'cs201-m8', label: 'Optimization / Greedy' },
      { from: 'math210-m8', to: 'phys-m8', label: 'Coupled Systems' },
      { from: 'cs201-m7', to: 'math210-m7', label: 'Orthogonal Traversal' },
    ];

    crossLinks.forEach((cl) => {
      if (nodePos[cl.from] && nodePos[cl.to]) {
        edges.push({ from: cl.from, to: cl.to, kind: 'cross', label: cl.label });
      }
    });

    // Determine highlighted edges connected to selectedId
    const connectedSet = new Set();
    if (selectedId) {
      connectedSet.add(selectedId);
      edges.forEach((e) => {
        if (e.from === selectedId) connectedSet.add(e.to);
        if (e.to === selectedId) connectedSet.add(e.from);
      });
    }

    const edgePathsHtml = edges.map((e) => {
      const a = nodePos[e.from];
      const b = nodePos[e.to];
      const isHighlighted = selectedId && (e.from === selectedId || e.to === selectedId);
      const dimmed = selectedId && !isHighlighted;

      if (e.kind === 'prereq') {
        // Horizontal or curved edge from right of a to left of b
        const x1 = a.x + nodeW;
        const y1 = a.cy;
        const x2 = b.x;
        const y2 = b.cy;
        const mx = (x1 + x2) / 2;
        const d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2 - 4} ${y2}`;
        const stroke = isHighlighted ? '#46785A' : '#7D9685';
        return `
          <path d="${d}" fill="none" stroke="${stroke}" stroke-width="${isHighlighted ? 2.4 : 1.7}"
            opacity="${dimmed ? 0.25 : 0.9}" marker-end="url(#arrow-prereq)" />
        `;
      } else {
        // Curved cross-course dashed edge between centers
        const dx = b.cx - a.cx;
        const dy = b.cy - a.cy;
        const curveX = (a.cx + b.cx) / 2 - dy * 0.14;
        const curveY = (a.cy + b.cy) / 2 + dx * 0.12;
        // Shorten slightly toward center edges
        const y1 = a.cy + (dy > 0 ? nodeH / 2 : -nodeH / 2);
        const y2 = b.cy + (dy > 0 ? -nodeH / 2 - 4 : nodeH / 2 + 4);
        const d = `M ${a.cx} ${y1} Q ${curveX} ${curveY}, ${b.cx} ${y2}`;
        const stroke = isHighlighted ? '#8E4754' : '#B68992';
        return `
          <g opacity="${dimmed ? 0.22 : 0.92}">
            <path d="${d}" fill="none" stroke="${stroke}" stroke-width="${isHighlighted ? 2.2 : 1.5}"
              stroke-dasharray="5 4" marker-end="url(#arrow-cross)" />
          </g>
        `;
      }
    }).join('');

    const nodesHtml = Object.values(nodePos).map(({ x, y, mod, course }) => {
      const learnt = mod.status === 'completed';
      const isSelected = selectedId === mod.id;
      const dimmed = selectedId && !connectedSet.has(mod.id);

      // Learnt = Cream Green, Not Learnt = Baby Pink
      const fill = learnt ? '#D8EDE0' : '#FFD9DE';
      const stroke = isSelected
        ? '#1C1E1B'
        : learnt ? '#46785A' : '#9E5260';
      const textCol = learnt ? '#183E28' : '#662431';
      const subCol = learnt ? '#3B664C' : '#853846';
      const shortTitle = mod.title.length > 21 ? mod.title.slice(0, 19) + '…' : mod.title;

      return `
        <g class="cs-graph-node" data-action="select-graph-node" data-module-id="${mod.id}" opacity="${dimmed ? 0.35 : 1}">
          <rect x="${x}" y="${y}" width="${nodeW}" height="${nodeH}" rx="12"
            fill="${fill}" stroke="${stroke}" stroke-width="${isSelected ? 2.5 : 1.6}" />
          <circle cx="${x + 16}" cy="${y + 18}" r="5.5" fill="${learnt ? '#46785A' : '#B34C5E'}" />
          <text x="${x + 27}" y="${y + 21}" font-family="Red Hat Mono, monospace" font-size="10" font-weight="600" fill="${subCol}">
            ${course.code} · ${mod.moduleCode.replace('Module ', 'M')}
          </text>
          <text x="${x + 12}" y="${y + 39}" font-family="Radio Canada Big, sans-serif" font-size="11.5" font-weight="600" fill="${textCol}">
            ${shortTitle}
          </text>
          <text x="${x + nodeW - 10}" y="${y + 21}" text-anchor="end" font-family="Red Hat Mono, monospace" font-size="9.5" font-weight="700" fill="${textCol}">
            ${mod.mastery}%
          </text>
        </g>
      `;
    }).join('');

    return {
      svg: `
        <svg viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}" style="display:block;min-width:${svgW}px;" role="img" aria-label="CS dependency graph of all learnt and unlearnt modules">
          <defs>
            <marker id="arrow-prereq" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#5D7D69" />
            </marker>
            <marker id="arrow-cross" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#9E5260" />
            </marker>
          </defs>
          ${edgePathsHtml}
          ${nodesHtml}
        </svg>
      `,
      edges,
      nodePos,
    };
  }

  // Visual Lollipop & Bubble Frequency Diagram for Repeated Mistakes
  function repeatedMistakesDiagram(mistakes) {
    const w = 500;
    const rowH = 62;
    const h = mistakes.length * rowH + 22;
    const maxCount = Math.max(4, ...mistakes.map((m) => m.count));

    const shortTags = [
      { label: 'du Integral Bounds', fix: 'Write u(a), u(b)' },
      { label: 'Radial Q_enc Shell', fix: '∫ ρ(r) 4πr² dr' },
      { label: 'Dielectric Q vs V', fix: 'Tag Fixed Q / V' },
    ];

    const rows = mistakes.map((m, i) => {
      const y = 34 + i * rowH;
      const meta = shortTags[i] || { label: m.pattern.slice(0, 22), fix: m.fix.slice(0, 18) };
      const ratio = m.count / maxCount;
      const trackStart = 158;
      const trackMax = 165;
      const dotX = trackStart + Math.round(ratio * trackMax);
      const r = 11 + m.count * 2.2;

      return `
        <g>
          <text x="12" y="${y - 3}" font-family="Radio Canada Big, sans-serif" font-size="12" font-weight="600" fill="#1C1E1B">${meta.label}</text>
          <rect x="12" y="${y + 5}" width="64" height="17" rx="5" fill="#EDE9E2" />
          <text x="44" y="${y + 17}" text-anchor="middle" font-family="Red Hat Mono, monospace" font-size="9.5" font-weight="600" fill="#484C46">${m.course}</text>

          <line x1="${trackStart}" y1="${y + 4}" x2="${trackStart + trackMax}" y2="${y + 4}" stroke="#E5E2DD" stroke-width="4" stroke-linecap="round" />
          <line x1="${trackStart}" y1="${y + 4}" x2="${dotX}" y2="${y + 4}" stroke="#B36574" stroke-width="4" stroke-linecap="round" />
          <circle cx="${dotX}" cy="${y + 4}" r="${r}" fill="#FFD9DE" stroke="#9E5260" stroke-width="1.8" />
          <text x="${dotX}" y="${y + 8}" text-anchor="middle" font-family="Red Hat Mono, monospace" font-size="10.5" font-weight="700" fill="#662431">${m.count}×</text>

          <rect x="358" y="${y - 9}" width="130" height="26" rx="8" fill="#D8EDE0" stroke="#7BA68B" stroke-width="1" />
          <text x="423" y="${y + 8}" text-anchor="middle" font-family="Red Hat Mono, monospace" font-size="10" font-weight="600" fill="#183E28">✓ ${meta.fix}</text>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${w} ${h}" width="100%" style="background:#F4F1EC;border:1px solid #DED9D0;border-radius:12px;" role="img" aria-label="Repeated mistakes frequency diagram">
        <text x="12" y="16" font-family="Red Hat Mono, monospace" font-size="9.5" font-weight="600" fill="#6F756D">PATTERN</text>
        <text x="235" y="16" text-anchor="middle" font-family="Red Hat Mono, monospace" font-size="9.5" font-weight="600" fill="#6F756D">FREQUENCY</text>
        <text x="423" y="16" text-anchor="middle" font-family="Red Hat Mono, monospace" font-size="9.5" font-weight="600" fill="#6F756D">FIX RULE</text>
        ${rows}
      </svg>
    `;
  }

  // Visual Spaced-Repetition Recall & Queue Diagram for Saved Concepts
  function revisionQueueDiagram(savedConcepts, modules) {
    const w = 500;
    const h = 152;
    const thresholdY = 92;

    // Plot retention decay curve across 7 days with clickable nodes
    const items = savedConcepts.slice(0, 4).map((item, idx) => {
      const mod = modules.find((m) => m.id === item.moduleId);
      const retention = mod ? mod.mastery : (54 + idx * 11);
      const x = 72 + idx * 118;
      const y = Math.max(30, Math.min(118, 128 - (retention / 100) * 95));
      const urgent = retention < 70;
      const shortName = item.title.length > 15 ? item.title.slice(0, 14) + '…' : item.title;
      return { item, retention, x, y, urgent, shortName };
    });

    const curvePts = items.length >= 2
      ? items.map((it) => `${it.x},${it.y}`).join(' ')
      : '';

    const nodesHtml = items.map((it) => {
      const fill = it.urgent ? '#FFD9DE' : '#D8EDE0';
      const stroke = it.urgent ? '#9E5260' : '#46785A';
      const textCol = it.urgent ? '#662431' : '#183E28';
      return `
        <g class="cs-graph-node" data-action="open-module" data-module-id="${it.item.moduleId}">
          <line x1="${it.x}" y1="${it.y}" x2="${it.x}" y2="132" stroke="#DED9D0" stroke-dasharray="3 3" />
          <circle cx="${it.x}" cy="${it.y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="2" />
          <text x="${it.x}" y="${it.y + 4}" text-anchor="middle" font-family="Red Hat Mono, monospace" font-size="11" font-weight="700" fill="${textCol}">${it.retention}%</text>
          <text x="${it.x}" y="144" text-anchor="middle" font-family="Radio Canada Big, sans-serif" font-size="10" font-weight="600" fill="#1C1E1B">${it.shortName}</text>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${w} ${h}" width="100%" style="background:#F4F1EC;border:1px solid #DED9D0;border-radius:12px;" role="img" aria-label="Spaced revision recall diagram">
        <line x1="20" y1="${thresholdY}" x2="${w - 16}" y2="${thresholdY}" stroke="#B36574" stroke-width="1.4" stroke-dasharray="5 4" />
        <text x="${w - 18}" y="${thresholdY - 5}" text-anchor="end" font-family="Red Hat Mono, monospace" font-size="9" font-weight="600" fill="#8E4754">70% Review Trigger</text>
        ${curvePts ? `<polyline fill="none" stroke="#6F756D" stroke-width="1.8" stroke-dasharray="3 3" points="${curvePts}" />` : ''}
        ${nodesHtml}
      </svg>
    `;
  }

  return {
    ringProgress,
    masteryTrendChart,
    conceptDiagram,
    moduleDependencyGraph,
    repeatedMistakesDiagram,
    revisionQueueDiagram,
  };
})();
