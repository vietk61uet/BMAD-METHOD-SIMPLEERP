# Sprint Change Proposal - Multi-language Support

## 1. Issue Summary

Stakeholders requested that Simple ERP support multiple UI languages instead of remaining English-only. The current PRD explicitly placed multi-language support outside MVP scope and deferred it to Phase 3, so this change moves internationalization and localization into the MVP plan.

## 2. Impact Analysis

### Epic Impact

- EPIC-006 UI/UX Foundation is affected because navigation, validation, notifications, loading states, and confirmation dialogs must use translation keys.
- EPIC-001 through EPIC-005 are affected where user-facing text appears in auth, employee, product, dashboard, and search workflows.
- EPIC-007 API & Backend Foundation has limited MVP impact if language preference is stored in the browser. Backend impact increases if user profile language persistence is required.
- New EPIC-008 Internationalization & Localization is added with 4 stories and 21 points.

### Story Impact

- Completed stories in auth and employee screens may need retrofit work to replace hardcoded UI text.
- Backlog stories should be implemented with translation keys from the start.
- Localization QA must be added before MVP acceptance.

### Artifact Conflicts

- PRD out-of-scope and roadmap sections conflicted with the new requirement and were updated.
- Epics and stories needed a new localization epic.
- Architecture needed an explicit frontend i18n choice and project structure update.
- Sprint status needed backlog entries for EPIC-008.

### Technical Impact

- Add a React i18n library, recommended `i18next` with `react-i18next`.
- Introduce locale resource files and namespaces for common, auth, employees, products, dashboard, and search.
- Add locale-aware formatting for dates, numbers, currencies, and relative timestamps.
- Add missing-translation detection and localization QA.

## 3. Recommended Approach

Recommended path: Direct Adjustment.

This change can be handled by adding a dedicated localization epic and applying translation-key requirements to future UI work. Because some authentication and employee stories are already done, a retrofit story is required, but a rollback is not justified. MVP scope increases by 21 story points, and the roadmap should expect roughly 2 additional weeks unless scope is reduced elsewhere.

Risk level: Medium. The main risk is UI text and validation messages being missed across existing screens.

## 4. Detailed Change Proposals

### PRD

OLD:
- Multi-language support was listed as MVP out of scope and Phase 3 work.

NEW:
- Multi-language support is included in MVP functional requirements under Internationalization & Localization.
- A language selector is added to UI requirements.
- Localization quality requirements and success metrics are added.
- Open questions capture the launch language list and persistence model.

### Epics and Stories

OLD:
- 7 epics, 38 stories, 131 points.

NEW:
- Add EPIC-008 Internationalization & Localization.
- Add stories 8.1 through 8.4.
- Total becomes 42 stories and 152 points.

### Architecture

OLD:
- No explicit i18n architecture or frontend resource structure.

NEW:
- Add `i18next + react-i18next` to frontend architecture.
- Add `src/i18n` resource structure.

### Sprint Status

OLD:
- No localization epic or stories tracked.

NEW:
- Add EPIC-008 and four localization stories as backlog.

## 5. Implementation Handoff

Scope classification: Moderate.

Recommended handoff:
- Product Owner: confirm supported MVP languages and whether browser-only language preference is acceptable.
- Developer agent: implement EPIC-008, beginning with Story 8.1 before additional UI work continues.
- QA: add localization checks for missing keys, layout resilience, and locale-aware formatting.

Success criteria:
- Users can switch between supported languages without logout.
- Supported MVP languages have complete translated UI strings.
- Existing and future MVP workflows render no raw translation keys or blank labels.
- Dates, numbers, currencies, and relative timestamps follow active locale formatting.
