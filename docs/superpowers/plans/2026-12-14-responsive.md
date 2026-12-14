# Responsive delivery

1. Use the approved production commit as comparator. Capture the same Chrome matrix and scroll traces before and after.
2. Preserve the desktop composition. On compact layouts split stage and editorial content, keep native horizontal chapter and venue rails, make panels and dialogs safe-area aware.
3. Introduce shared projection and render policy in responsive-stage.mjs. Apply it to both cameras after choreography. Keep existing desktop rendering; compact devices step down according to frame pacing.
4. Verify all chapter anchors, seven venues, WebGL and fallback, touch scroll and browser history. Compare screenshots and record measured limits. Gate production on Human QA.
