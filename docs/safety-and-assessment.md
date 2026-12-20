# Safety and assessment principles

## Intended use

ClinSim AI is a prototype for medical education and formative practice only. It is not intended for diagnosis, triage, treatment selection, or use in patient care.

## Case governance

Before a case is used in teaching:
1. Define the learner level and measurable learning objectives.
2. Have relevant clinical faculty review the case, answer key, rationale, and references.
3. Record case version, reviewer, review date, and next review date.
4. Check for ambiguity, bias, accessibility barriers, and unintended unsafe interpretations.
5. Re-review content when relevant guidance changes.

## AI design requirements (future phases)

- Ground generated dialogue in a bounded, approved case record.
- Do not invent observations, test results, or patient history.
- Clearly distinguish supplied facts from missing information.
- Refuse real-patient diagnosis and direct users to appropriate clinical supervision.
- Log model and prompt versions for evaluation while minimizing personal data.
- Keep a human educator responsible for case approval and high-stakes assessment.

## Assessment

Use formative feedback, not a single correctness score, to assess:
- Information gathering
- Recognition of potentially serious presentations
- Differential diagnosis and uncertainty
- Prioritization and justification
- Communication and reflection

Any summative use requires a separately designed validation process, documented rubric, trained assessors, and institutional approval.

## Privacy

The demo contains fictional data only. Do not enter patient-identifiable or confidential information. Future deployments must complete a privacy, security, and institutional governance review before collecting learner or patient-related data.
