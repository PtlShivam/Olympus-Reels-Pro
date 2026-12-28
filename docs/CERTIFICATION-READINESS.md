# Olympus Reels Pro — Certification Readiness Register

**Release status: NOT CERTIFIED — NOT APPROVED FOR REAL-MONEY GAMBLING**

This repository is a virtual-credit demonstration. This register is a preparation aid, not a legal opinion, regulator decision, laboratory report, or certification.

## Intended regulatory route

The intended business model is a Malta B2B game supplier. The Malta Gaming Authority (MGA) describes a Critical Gaming Supply licence as a B2B authorisation for qualifying supplies such as managing material elements of a game or software that processes essential regulatory records. Whether this product and the applicant's activities fall within that scope must be confirmed with the MGA and Malta-qualified counsel.

Official starting points:
- MGA — Game Providers and Back Office: https://www.mga.org.mt/licensee-hub/applications/b2b-licences/game-providers-and-back-office/
- MGA — New Games approval materials: https://www.mga.org.mt/app/uploads/Approval-of-New-Games-Enclosures.pdf
- MGA — Prior approval requirements: https://www.mga.org.mt/licensee-hub/compliance/licensees-information-reporting-requirements/prior-approval-requirements/
- Malta public service — Gaming Licence application overview: https://www.servizz.gov.mt/en/services/web-00508

A B2B supplier licence is not a game certificate and is not a blanket authorisation to offer gambling in every country. Country-by-country distribution approval remains a separate release gate.

## Current prototype findings

The current code must not be represented as a certified game. Initial source review identifies at least these gaps:

1. **RNG** — `server.js` uses Node.js `crypto.randomInt` with weighted symbol selection. This is suitable for a demo, but it is not an independent RNG test certificate or proof that the complete production game system meets a regulator's requirements.
2. **Game mathematics** — the symbol weights, paytable, paylines, scatter/free-spin feature and payout logic have not been independently verified. No certified theoretical RTP, hit frequency, volatility profile, maximum exposure or simulation report is supplied.
3. **Feature rules** — game rules and edge cases need a formal specification, including wild substitution, scatter counting, free-spin bet treatment, rounding, interrupted sessions and maximum win handling.
4. **State and records** — sessions and aggregate demo metrics are held in process memory. There is no durable, tamper-evident round ledger, reconciliation trail, operator settlement record or production-grade recovery design.
5. **Security** — no independent penetration test, threat model, secrets review, access-control assessment or production hardening report is included.
6. **Operations** — no approved production architecture pack, backup/restore evidence, disaster-recovery test, monitoring/alerting evidence, incident process or change-management controls are included.
7. **Operator integration** — the project has no certified operator wallet integration, authenticated signed round protocol, idempotency/replay protection, settlement reconciliation or operator acceptance evidence. The current balance is demo-only.
8. **Supplier governance** — company eligibility, ownership/director fit-and-proper checks, key-function appointments (if applicable), policies, contracts, outsourcing controls and regulatory filings are not evidenced in this repository.

## Required work before a laboratory submission

- Freeze and version the exact game build, server build, configuration, paytable and rules.
- Write a complete game specification and mathematically derive theoretical RTP and feature probabilities from the final implementation.
- Build reproducible simulation tooling and retain test vectors, seeds where appropriate, run parameters, output summaries and independent review.
- Select an RNG architecture and testing scope with an independent laboratory acceptable to the relevant regulator. Do not claim that `crypto.randomInt` alone is certified.
- Implement durable, access-controlled, tamper-evident round/event records and documented retention, export and reconciliation.
- Implement production security controls, secure deployment configuration, dependency and vulnerability management, monitoring, backup/restore and disaster recovery.
- Define the operator integration contract, authentication, idempotency, error handling, settlement and reconciliation tests. Keep any wallet integration in a segregated test environment until authorised.
- Prepare the technical architecture, essential components, system specifications, game sheets, rules, RTP evidence, RNG certificate and other documents requested by the MGA/lab.
- Obtain independent testing and the required MGA/operator approvals before any regulated launch.

## Release gates

| Gate | Evidence required | Status |
|---|---|---|
| Legal entity and supplier scope | EU/EEA applicant assessment and Malta legal advice | NOT STARTED |
| MGA authorisation | Applicable B2B licence/recognition and scope confirmed | NOT STARTED |
| Game math | Signed game rules, verified RTP and simulation report | NOT STARTED |
| RNG | Independent lab report/certificate for the production system | NOT STARTED |
| Technical audit | Independent systems/security test and remediation closure | NOT STARTED |
| Operations | Durable records, recovery, monitoring and security evidence | NOT STARTED |
| Operator integration | Approved operator test and reconciliation sign-off | NOT STARTED |
| Jurisdiction approval | Written confirmation for each target market | NOT STARTED |

## Hard release controls

- Virtual credits only in this repository.
- No deposits, withdrawals, cash prizes, real-money wallet, payment processing or real-money wagering.
- Do not connect this build to a real-money operator.
- Do not display regulator seals, laboratory logos, licence numbers or claims of certification unless they are genuine, current and authorised for this exact entity/product/scope.
- Keep Norway excluded from real-money distribution unless and until the competent Norwegian authority confirms a lawful route for the exact activity.

## Change control

Any change to the RNG, game engine, math model, paytable, bonus rules, jackpot logic, server configuration or critical deployment component must be assessed for regression testing, lab impact and regulator notification/approval before a regulated release. Maintain an immutable mapping from each tested build to its source commit and deployed artifact.
