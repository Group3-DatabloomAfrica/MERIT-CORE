# MERIT-CORE — Living Taxonomy Design Principles

*(Phase 2+ ambition, captured for future reference. Does not block current build. Not yet built or committed anywhere.)*

**Core frame:** Conventional taxonomies (ESCO, degrees, job titles) are frozen at publication — defined once, reality forced to fit until manually revised. MERIT-CORE's classification + verification layers should instead behave as a *living taxonomy* — continuously reshaped by real evidence, with correction built in at every layer rather than bolted on after.

## Individual-level (member/skill) principles
1. Allow ambiguity explicitly (primary + optional secondary category, or an "ambiguous" flag) rather than forcing a single bucket.
2. Member overrides of a suggested classification are a logged signal, not a silent correction — used to improve the system, not just the member's record.
3. Show confidence/ambiguity to the member at the point of self-classification, honestly — never blend into a hidden score.
4. Evidence submitted for a skill can itself signal the classification was wrong for that instance — classification isn't fixed per skill, it can vary per how someone actually practices it.
5. "Uncertain" classification routes to the safer/more conservative verification path, rather than blocking or forcing a guess.
6. Audit the classification/self-selection step itself for gameability — don't assume only the verification step can be gamed.

## System-level (catalog/category) principles
7. Open skill intake — members/partners can propose skills not yet in the catalog, provisionally classified, not rejected for absence.
8. Categories themselves can split or spawn from clusters of un-fitting proposed skills, not just reassign skills to existing categories.
9. Evidence-first beats classification-first for novelty — competence can be recognized before a skill is even properly named/classified.
10. New skills can carry lineage/composition from existing skills (e.g., "prompt engineering" ≈ technical writing + iterative testing), useful for partial skill-gap matching later.
11. Classification changes must be versioned/timestamped — a member verified under an old classification must not retroactively look wrong.
12. Skills can decay (flagged low-activity/legacy) without deletion — growth and decay are the same mechanism, opposite directions.
13. A lightweight, non-bureaucratic graduation rule is needed for "proposed → real" skills (e.g., N distinct members with evidence, or admin confirmation) to prevent catalog bloat/noise.

## Aggregate-level (trend-sensing) principles
14. Individual-member signals (overrides, ambiguity, evidence mismatch) and aggregate/network signals (patterns across all members) are different jobs — don't conflate member-facing UX with admin-facing trend-sensing.
15. Recurring skill *combinations* across members are themselves a signal of an emerging, unnamed composite role — surfaced to an admin as a trend prompt, not automated into a live decision.
16. Hiring Partner presence (not job postings) could someday be a very weak, fully passive demand signal (e.g., industry/sector field) — flagged as speculative, brushes against the "no job postings" boundary, needs its own careful scoping later, not proposed now.

## Additional depth notes
17. Different layers can use different granularity without needing to strictly nest — e.g., a coarse member-facing category and a fine-grained internal routing code (ESCO S1-S8) can both be true at once without a forced hierarchy between them.
18. Per-person evidence has a shelf life independent of catalog-level skill popularity — related to the existing `VERIFICATION_VALIDITY_MONTHS` expiry concept already present in the codebase.
19. Entirely new role archetypes (not just new skills) are the harder case for a "living" system — worth later confirming an admin can stand up a new role archetype from existing + newly proposed skills without a schema change.
20. A simple guardrail against open-intake noise: require a proposed skill to point at real evidence before it is even visible as "proposed," rather than allowing a bare name submission.

## Standing build discipline derived from this (applies now, not just later)
Don't build anything in the classification or verification layers that assumes the taxonomy is finished. Concretely: leave room for ambiguity/secondary category, don't hard-delete superseded classifications, don't treat the skills list or category list as a closed set — even in near-term work.
