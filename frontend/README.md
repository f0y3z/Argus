# Argus — Frontend Prototype

> **Upload your materials, get a personalized path to the exam.**

Argus is an AI-powered adaptive study coach built for university students. It transforms scattered course materials—lecture slides, PDFs, handwritten notes, teacher problem sheets, and past exam papers—into structured, prerequisite-ordered learning pathways that dynamically adapt to exam urgency, mastery gaps, and each learner's preferred study pattern.

> **Prototype Note:** This Round 1 frontend prototype runs entirely in the browser using pre-loaded sample data (`js/data.js`). Every course, timeline step, learning pattern, chatbot prompt, evaluation, dependency graph node, and resource upload flow is clickable and interactive.

---

## Screenshots

### 1. Main Dashboard & Unified Study Timeline
Bold course overview cards paired with a cross-course **Today's Study Timeline** (`Sorted by Argus`) featuring pin/skip controls, Focus/Card view switching, and one-click resume.

![Main Dashboard](screenshots/dashboard.png)

### 2. Course View & Pace Verdict
Prerequisite-ordered module pathway with a live **Pace & Deadline Verdict** comparing current daily study minutes against exam readiness targets.

![Course View](screenshots/course-view.png)

### 3. Adaptive Module Learning & Sider-Style Argus AI
Live **Learning Pattern** adaptation (`Example-First`, `Concept-First`, `Small-Steps & Slow Pace`, `Diagram-Heavy`, `Quick Recap`, `Challenge-Heavy`), source-grounded lessons, and a permanent Sider-style **Argus AI** tutor sidebar.

![Module Learning](screenshots/module-learning.png)

### 4. Profile, Learning Analytics & CS Dependency Graph
Information-rich analytics featuring an interactive **CS Module Cross-Matching & Dependency Graph** (cream-green for learnt modules, baby-pink for unlearnt modules), mastery/quiz trendlines, a 10-week study consistency heatmap, and visual diagrams for repeated mistakes and spaced-revision queues.

![Profile & Learning Analytics](screenshots/profile-analytics.png)

---

## Key Features Implemented

- **Unified Cross-Course Timeline (`js/screens/dashboard.js`)**: Ranks modules across all enrolled courses (`PHYS 202`, `MATH 101`, `CS 201`, `MATH 210`) by exam proximity, mastery gaps, and teacher-sheet priority, with **Pin**, **Skip**, **Show All**, and **Focus View** toggling.
- **Course Pace & Readiness Verdict (`js/screens/courseView.js`)**: Computes `On Track`, `Off Track`, or `At Risk` verdicts with actionable daily study-time fixes.
- **Adaptive Teaching Engine (`js/screens/moduleLearning.js`)**: Dynamically reorders and formats module content across 6 learning presets alongside a permanent, source-cited **Argus AI** side panel.
- **Mixed-Format Evaluation & Results (`js/screens/evaluation.js`, `js/screens/results.js`)**: Supports Written Explainer, Multiple Choice, and Numeric Problem Solving questions, updates concept/module mastery, flags weak concepts, and promotes the recommended next module back onto the dashboard timeline.
- **Analytics & CS Knowledge Graph (`js/screens/profile.js`, `js/charts.js`)**: Interactive directed prerequisite & cross-topic graph, mastery/quiz accuracy trends, consistency heatmap, mistake-frequency diagram, and spaced-revision retention diagram.
- **Resource Ingestion & Preview (`js/components/uploadModal.js`)**: Supports existing or new courses, resource priority tags (`Teacher Sheet`, `Class Notes`, `Past Exam Paper`, `PDF Slides`), a 5-step extraction preview, and live pathway updates.

---

## Project Structure

```text
frontend/
├── index.html                      # Application entry point
├── styles/
│   ├── tokens.css                  # Design tokens (warm cream, sage green, baby pink, typography)
│   └── app.css                     # Responsive layout & component styles
├── js/
│   ├── app.js                      # Top navigation shell, global event delegation & startup notice
│   ├── store.js                    # Reactive client-side state, pathway sorting & grading logic
│   ├── data.js                     # Seed courses, modules, lessons, evaluations & analytics
│   ├── charts.js                   # SVG charts, CS dependency graph & visual diagrams
│   ├── icons.js                    # Inline SVG vector icons
│   ├── components/
│   │   └── uploadModal.js          # Resource upload & 5-step module preview modal
│   └── screens/
│       ├── dashboard.js            # Main Dashboard & Unified Study Timeline
│       ├── courses.js              # My Courses directory
│       ├── courseView.js           # Course Module Pathway & Pace Verdict
│       ├── moduleLearning.js       # Adaptive Lesson & Sider-style Argus AI sidebar
│       ├── evaluation.js           # Written, MCQ & problem-solving evaluation
│       ├── results.js              # Score, mastery gain & weak-concept feedback
│       └── profile.js              # Profile, CS graph & analytics visualizations
└── screenshots/
    ├── dashboard.png
    ├── course-view.png
    ├── module-learning.png
    └── profile-analytics.png
```

---

## Running Locally

No build tools or package installation are required—the frontend is pure modular HTML, CSS, and vanilla JavaScript.

1. From the `frontend/` directory, start any static HTTP server:
   ```bash
   python -m http.server 4173
   ```
2. Open [http://localhost:4173](http://localhost:4173) in your browser (or open `index.html` directly).
