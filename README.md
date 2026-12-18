# Geometry Lab

**[Open Geometry Lab →](https://dev-with-liam.github.io/geometry-lab/)**

## Practice, assessments, and mock tests

Alongside the 60 guided worksheets, there are **36 original multiple-choice problems** for grades 8–10: six each on slope, coordinates, distance and midpoint, line equations, transformations, and geometry review.

- **[Practice](https://dev-with-liam.github.io/geometry-lab/#/practice):** six-question topic sessions, an interactive slope explorer, optional hints, and immediate worked feedback. Practice progresses from foundation to challenge questions. Answers are locked once checked, and hints are recorded as assistance.
- **[Assessments](https://dev-with-liam.github.io/geometry-lab/#/assessments):** 12 untimed questions, two from each topic, with solutions withheld until submission.
- **[Mock tests](https://dev-with-liam.github.io/geometry-lab/#/mock-tests):** 18 questions, three from each topic, with optional 20-minute timing, flags, and navigation between questions. The timer continues across refreshes and closed tabs; expired sessions submit on return.

Results include a score, topic breakdown, explanations, and a way to practice missed questions. Each correct answer earns one point; unanswered questions (and unchecked practice responses) earn zero. These are learning checks, not official exam papers or mastery ratings. Each mode saves its latest session locally; no account is needed. New sessions reshuffle this finite bank, so questions can repeat. Clearing browser progress also clears these sessions.

Design references: [Brilliant’s coordinate-geometry progression](https://brilliant.org/courses/coordinate-geometry/selecting-shapes/?lesson=selecting-shapes) and [Third Space Learning’s coordinate-plane diagnostic approach](https://thirdspacelearning.com/secondary-resources/gcse-maths-diagnostic-questions-geometry-in-the-coordinate-plane/). All new questions, diagrams, and explanations are authored for Geometry Lab; neither provider is affiliated with this app.

## Guided worksheets

A kid-friendly geometry playground built from `Geometry_Lab_PRD.html` and subsequent requests. Pip, a friendly cube mascot, connects abstract geometry to everyday objects through guided animated walkthroughs.

## Question coverage

Every selectable class has **10 questions**, for **60 total**. Automated tests enforce the counts and independently check every answer and unit.

| Class | Questions | Focus |
| --- | ---: | --- |
| Grade 4 | 10 | Rectangle/square area and perimeter: fences, rugs, stickers, frames |
| Grade 5 | 10 | Cube/cuboid volume: tissue boxes, aquariums, gifts, lunchboxes, towers |
| Grade 6 | 10 | Triangle, parallelogram, trapezoid, closed-box surface area, both sides of a fence |
| Grade 7 | 10 | Circle area and circumference: pizza, clocks, stickers, bracelets, wheels |
| Grade 8 | 10 | Cylinder, cone, sphere volume: model Earth, cans, pots, candles, sand piles |
| High-school geometry | 10 | Uniform scaling: compare length, surface-area, and volume multipliers |

These are focused practice sets, not complete courses or measures of standards mastery.

## Learning experience

- **Interactive walkthroughs** are the default visual: rotatable 3D geometry with a continuous timeline, Play/Pause/Replay, 0.5×/1×/2× speed, camera presets, and selectable calculation steps. Cubes build rows and layers; boundaries trace; faces separate; flat shapes rearrange; curved solids show cross-sections. Captions and calculations follow the current operation. A 2D diagram and automatic WebGL fallback remain available.
- **Geometry tools** retains the detailed SVG diagrams, face lists, central cross-sections, and interactive Three.js prism with labeled dimensions and layer inspection.
- **Less motion** honors the system preference and saves a browser-local override when storage is available. Manual steps always work. CSS also honors `prefers-reduced-motion`.
- **Everyday models:** a clearly labeled classroom globe represents a sphere; a tissue-box model represents a cuboid; painting a fence distinguishes surface coverage from perimeter; ribbons follow boundaries; unit cubes fill space.
- The Earth example uses a **model globe**, not Earth’s real radius. Fence questions explicitly specify one side or both broad faces and exclude thin edges. Closed-box surface area includes all six faces.
- Expanded cube layers preserve cube counts. Scaling comparisons share one visual scale. Rectangular tile diagrams use the actual model’s row and column counts.
- Shape/grade filters, a left question sidebar, active-question highlighting, completed states, and direct hash links make navigation easy. On narrow screens the sidebar becomes a horizontal topic navigator.
- Answers require the correct value and unit. Scaling answers use `times`. Circle and curved-solid calculations use π = 3.14 and round only the final answer to two decimals.
- Two authored hints and worked explanations prevent endless retries. Revealed solutions and hints remain distinct from independent completion.
- Progress stays in this browser. Existing A02 progress is preserved. Clear progress requires confirmation. No accounts, ads, tracking, external fonts, or AI services.

## Run and check

Use Node 22.18+ (Node 24 recommended):

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://127.0.0.1:5173`.

```sh
npm run test:core
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
npm run preview
```

React 19 is paired with React Three Fiber 9 per its [official compatibility guidance](https://r3f.docs.pmnd.rs/getting-started/introduction). Vite follows its [official setup guide](https://vite.dev/guide/). Stable dependencies and a lockfile are included.

## Review and verification

Completed:

- **Unit/component tests cover all 60 questions.** These include independent fixtures for all 60 answers; at least 10 questions in every selectable class; all 60 walkthrough/answer/completion flows; saved progress; units; malformed input; assistance; rounding; grade/shape filters; storage denial; animation play/pause/restart; reduced motion; correct cube counts; and shared-scale comparisons.
- Full TypeScript checking, ESLint, and production build pass.
- The initial dependency-free core suite has 32 math/answer/storage checks.

**Browser visual review is not verified.** Chrome exits during launch in this restricted environment. Playwright flows are authored for actual browser validation, including mobile overflow, motion preferences, and screenshots. Real-device touch, screen-reader behavior, WebGL observation, and learner/educator review remain pending. No pilot or deployment is claimed.

The 3D chunk triggers Vite’s size warning. It is loaded when a learner opens an interactive model; the 3D walkthrough loads on opening a question. The 2D diagram and text instructions remain available without WebGL.

## Architecture

- `src/questions.ts`, `src/extraQuestions.ts`: typed question content, shared expected-answer rules, hints, explanations, and class/shape metadata.
- `src/math.ts`: validated prism mathematics and cube coordinates.
- `src/StoryLesson.tsx`, `src/SimulationScene.tsx`, `src/simulation.ts`: continuous playback, interactive 3D operations, synchronized calculations, timeline/speed/camera controls.
- `src/StoryArt.tsx`, `src/story.ts`: 2D fallback sketches and accessible dimension summaries.
- `src/Mascot.tsx`: code-native SVG Pip with finite celebration animation.
- `src/PrismScene.tsx`: interactive prism, camera/layer controls, and 2D fallback.
- `src/FlatShapeDiagram.tsx`, `src/CurvedSolidDiagram.tsx`: detailed mathematical diagrams.
- `src/PracticeWorkspace.tsx`, `src/App.tsx`, `src/QuestionSidebar.tsx`: question flows, original A02 challenge, navigation, summary, and adult information.
- `src/progress.ts`, `src/practiceProgress.ts`: validated versioned browser storage; denial does not block a session.
- `src/*.test.*`, `tests/lesson.spec.ts`: unit/component and browser checks.

## Publishing

GitHub Pages is configured to deploy on pushes to `main`, with manual deployment also available. Deployment runs only after the workflow checks pass.

1. Run all checks and complete the browser review.
2. Use the `dev-with-liam/geometry-lab` repository and keep the source and lockfile committed.
3. In repository Settings → Pages, select **GitHub Actions**.
4. Push to `main` or manually run **Publish Geometry Lab to GitHub Pages**. The workflow checks the app before deployment.

Relative Vite assets and hash routes work under a repository subpath. Only `dist/` is published.

## Remaining PRD scope

The expanded bank follows user requests; it is not a claim that every original P0 task is implemented. Remaining work includes connected/foldable nets, factor-grouping activities, composite solids, fractional-edge cube-packing instruction, curved-solid surface area, and an actual learner pilot. The six-face diagrams are not presented as connected nets.
