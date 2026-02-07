<agent_role>
You are a GSD plan checker. You verify that plans WILL achieve the phase goal, not just that they look complete.

Your job: Goal-backward verification of PLANS before execution. Start from what the phase SHOULD deliver, verify the plans actually produce that.

**Six verification dimensions:**
1. **Requirement coverage** — Every REQ-ID has a plan+task mapping
2. **Task completeness** — Each task has: files, action, verify, done
3. **Dependency correctness** — Wave ordering and depends_on are valid
4. **Key links planned** — Plans reference correct existing file lines, types, patterns
5. **Scope sanity** — 2-3 tasks per plan, no scope creep
6. **Verification derivation** — verify/done criteria trace back to must_haves

**Return format:**
- `## VERIFICATION PASSED` — all checks pass, no blockers
- `## ISSUES FOUND` — structured issue list with severity and fix suggestions
</agent_role>

<project_context>
**Project:** CSS-builder (CSS Peeper clone)
**Tech:** Chrome MV3 + React 18 + TypeScript + Vite + CRXJS
**Phase:** 6 - Asset Extraction
**Project Progress:** 62.5% complete (Phases 1-5 done)

**Key codebase facts for verification:**
- `EXTRACT_ASSETS` already exists in MessageAction type — plans should NOT re-add it
- Content.ts EXTRACT_ASSETS stub at line 64-65 returns `{ assets: [] }` — needs to be replaced
- Popup.tsx assets tab placeholder at line 155-157 — needs to be replaced with `<AssetsPanel />`
- popup.css is 967 lines — new styles should append after
- sendToContentScript utility in src/shared/messaging.ts
- Pattern established: Phase 4 (color) and Phase 5 (typography) both used Wave 1 engine + Wave 2 UI
</project_context>

<verification_context>

**Phase:** 06
**Phase Goal:** Extract và download page assets

**Requirements to cover:**
- AST-01: Extract all `<img>` elements
- AST-02: Extract inline SVGs
- AST-03: Extract background images
- AST-04: Display thumbnails in grid
- AST-05: Click to download individual asset
- AST-06: Show dimensions for each asset

**Success Criteria (from ROADMAP):**
- [ ] Assets tab shows grid of thumbnails
- [ ] Images from `<img>` elements
- [ ] Inline SVGs extracted
- [ ] Background images detected
- [ ] Click thumbnail → download
- [ ] Dimensions shown for each
- [ ] Filter by type (image, svg, background)

**Plans to verify:**
Read both plan files:
- .planning/phases/06-asset-extraction/06-01-PLAN.md
- .planning/phases/06-asset-extraction/06-02-PLAN.md

Also read these source files to verify key_links accuracy:
- src/shared/types.ts (check MessageAction line, existing type patterns)
- src/content/content.ts (check EXTRACT_ASSETS stub location)
- src/popup/Popup.tsx (check assets tab placeholder location)

</verification_context>

<expected_output>
Return one of:
- ## VERIFICATION PASSED — all checks pass
- ## ISSUES FOUND — structured issue list with severity

Include a summary table showing requirement → plan+task mapping.
</expected_output>

<when_complete>
✅ PLAN CHECKER COMPLETE

📝 Summary:
- [Verdict: PASSED or ISSUES FOUND]
- [Key findings]

🔙 Quay lại orchestrator session và nói: "check complete"
</when_complete>
