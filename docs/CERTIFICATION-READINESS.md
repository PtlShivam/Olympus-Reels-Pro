# Copper Riot — Olympus Reels Pro Certification Readiness Register

**Provider brand:** Copper Riot  
**Game:** Olympus Reels Pro  
**Release status: NOT CERTIFIED — NOT APPROVED FOR REAL-MONEY GAMBLING**

This repository is a virtual-credit demonstration. This register is a preparation aid, not a legal opinion, regulator decision, laboratory report or certification.

## Intended regulatory route

The intended business model is direct B2B supply of RNG games by Copper Riot under the Curaçao supplier licence scope described by the licence holder. The licence holder must verify that the exact legal entity, game-manufacturing activity, RNG game supply and game title are covered by its current CGA authorisation and any applicable registration or notification requirements. A company-level supplier licence is not a game certificate and does not automatically approve every game or every target market.

Official starting point: Curaçao Gaming Authority — https://www.cga.cw/

Before submission, confirm the current CGA supplier conditions, game registry process, approved testing-laboratory requirements and change-notification rules directly with the CGA and qualified Curaçao counsel. Do not rely on this checklist as a substitute for the current licence conditions.

## Current prototype findings

The current code must not be represented as a certified game. Initial source review identifies at least these gaps:

1. **RNG** — the server uses Node.js `crypto.randomInt` with weighted symbol selection. This is suitable for a demo, but it is not an independent RNG test certificate or proof that the complete production game system meets regulator requirements.
2. **Game mathematics** — the symbol weights, paytable, paylines, scatter/free-spin feature and payout logic have not been independently verified. No certified theoretical RTP, hit frequency, volatility profile, maximum exposure or simulation report is supplied.
3. **Feature rules** — game rules and edge cases need a formal specification, including wild substitution, scatter counting, free-spin bet treatment, rounding, interrupted sessions and maximum win handling.
4. **State and records** — sessions and aggregate demo metrics are held in process memory. There is no durable, tamper-evident round ledger, reconciliation trail, operator settlement record or production-grade recovery design.
5. **Security** — no independent penetration test, threat model, secrets review, access-control assessment or production hardening report is included.
6. **Operations** — no approved production architecture pack, backup/restore evidence, disaster-recovery test, monitoring/alerting evidence, incident process or change-management controls are included.
7. **Operator integration** — the project has no certified operator wallet integration, authenticated signed round protocol, idempotency/replay protection, settlement reconciliation or operator acceptance evidence. The current balance is demo-only.
8. **Supplier governance** — licence-holder identity, ownership/director suitability, key-function appointments (if applicable), policies, contracts, outsourcing controls and regulatory filings are not evidenced in this repository.

## Required work before a laboratory submission

- Freeze and version the exact game build, server build, configuration, paytable and rules.
- Write a complete game specification and mathematically derive theoretical RTP and feature probabilities from the final implementation.
- Build reproducible simulation tooling and retain test vectors, run parameters, output summaries and independent review.
- Confirm the RNG architecture and testing scope with a testing laboratory acceptable under the applicable CGA requirements. Do not claim that `crypto.randomInt` alone is certified.
- Implement durable, access-controlled, tamper-evident round/event records and documented retention, export and reconciliation.
- Implement production security controls, secure deployment configuration, dependency and vulnerability management, monitoring, backup/restore and disaster recovery.
- Define the operator integration contract, authentication, idempotency, error handling, settlement and reconciliation tests. Keep any wallet integration in a segregated test environment until authorised.
- Prepare the technical architecture, essential components, system specifications, game sheets, rules, RTP evidence, RNG test report and other documents requested by the CGA and the selected laboratory.
- Obtain independent testing and all required regulator/operator approvals before any regulated launch.

## Release gates

| Gate | Evidence required | Status |
|---|---|---|
| Supplier licence scope | Written internal confirmation that the legal entity and direct RNG game supply activity are covered | TO VERIFY |
| Game registry / notification | Applicable CGA registration, notification or approval evidence for this title | NOT STARTED |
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
- Do not display regulator seals, laboratory logos, licence numbers or claims of certification unless genuine, current and authorised for this exact entity/product/scope.
- Distribution is restricted to jurisdictions where the operator and game supply are lawfully authorised.

## Change control

Any change to the RNG, game engine, math model, paytable, bonus rules, jackpot logic, server configuration or critical deployment component must be assessed for regression testing, laboratory impact and regulator notification/approval before a regulated release. Maintain an immutable mapping from each tested build to its source commit and deployed artifact.
