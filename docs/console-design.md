# Kuraisler portfolio motion and navigation

The header and mobile dock share seven destinations. Arrow keys move between focused navigation items. Browser Back and Forward restore the active screen. Each screen owns its own overflow, so reading a long entry cannot accidentally open another destination. Contact drafts stay in memory while switching screens and clear after submission or a page reload.

## Design decisions

- **Keep location visible.** [Sony's PS5 UX walkthrough](https://blog.playstation.com/2020/10/15/first-look-playstation-5s-next-generation-user-experience/) shows how the Control Center and activity cards keep actions accessible in context. Navigation stays in place across the portfolio. Skills links open the relevant projects directly.
- **Show focus and selection separately.** [Microsoft's game UI guidance](https://learn.microsoft.com/en-us/gaming/game-bar/designguide/widgetui) distinguishes focus from rest and hover. A moving frame marks the selected technology or timeline item. An outline identifies keyboard focus.
- **Keep changes short.** [Nielsen Norman Group's guidance on duration](https://www.nngroup.com/articles/animation-duration/) ties timing to complexity and distance. A new screen travels 38 pixels over 270 ms while the previous screen fades out over 160 ms. Both transitions start together. The outgoing screen is inert during that overlap.
- **Separate physical movement from fades.** [Material Design's motion system](https://m3.material.io/styles/motion/overview/how-it-works) distinguishes spatial movement from effects. Moving selection frames use damped springs. Screen opacity uses bounded easing. Skill tiles appear 26 ms apart, so the last of eight starts after 182 ms.
- **Avoid layout work on each frame.** [web.dev's animation guide](https://web.dev/articles/animations-guide) recommends transforms and opacity. [Motion layout animations](https://motion.dev/docs/react-layout-animations) let a highlight move between differently sized controls. The site no longer needs a permanent smooth-scroll loop.
- **Respect motion preferences.** [Motion's accessibility guidance](https://motion.dev/docs/react-accessibility) informs reduced-motion mode. The screen change becomes a 90 ms fade and moving backgrounds stop. The mobile dock accommodates seven targets with safe-area spacing. [WCAG target sizing](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) gives a minimum reference of 24 by 24 CSS pixels, subject to exceptions.

## Maintenance

The screen names and fragments are in src/data/destinations.js. The screen animations and interactive panels are in src/components/Screens.jsx. The header and dock live in src/components/ProjectConsole.jsx. Responsive layout and motion preferences are in src/components/screens.css. The header uses an animated text wordmark. The sound cues are synthesized in src/utils/useConsoleAudio.js.
