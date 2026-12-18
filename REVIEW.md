# Geometry Lab review

The original PRD supplied the Week 1 foundation. Later user requests expanded the app into an illustrated practice bank with grades, shapes, multiple questions, and a child-friendly mascot. Current scope is 60 questions: 10 each for grades 4–8 and high-school uniform scaling.

## Teaching and mathematical review

- Pip’s three-step walkthrough starts with a familiar object, highlights the quantity being measured, and connects the model to a method. Computed final answers stay hidden until a checked response or solution reveal.
- A sphere can be a model Earth; dimensions explicitly refer to a classroom globe. A cuboid is connected to a miniature tissue-box model. Fence painting specifies one face or both broad faces; it is not confused with perimeter or a closed box’s six-face surface area.
- Rectangular unit tiles and unit cubes are generated from the actual dimensions. Layer separation changes presentation only. The common-scale comparison preserves the requested ratio between matching edges.
- Area, perimeter, circumference, volume, surface area, and dimensionless scale factors use distinct answer rules and units. Known independent fixtures check every authored answer, including fractional scaling and rounding.
- Existing progress remains valid because original question IDs and answers are preserved. New questions receive their own progress entries.
- Animations run only on request, stop after one sequence, can be paused, and support manual steps and reduced motion. The reduced-motion preference is retained locally where possible.

## Verification

123 automated tests pass, including a complete learner flow for every question and coverage checks for every class. Type checking, lint, and the production build pass. No numerical inconsistencies were found by these checks.

A browser review was attempted again; Chrome exited during launch in the restricted environment. No successful screenshot, mobile-browser check, or visual approval is claimed. Browser-level Playwright checks are prepared, including animation controls, motion preferences, and mobile layouts. Learner/content review and an actual pilot remain outstanding.

## Release limits

This is focused practice, not a complete curriculum or a mastery assessment. Connected/foldable nets and several original PRD activities remain future work. The site has not been published to GitHub Pages yet.
