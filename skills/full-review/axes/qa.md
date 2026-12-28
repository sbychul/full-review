# qa axis

Test strategy (testing pyramid: prefer a unit test of a pure function over an E2E test). (a) Changed logic no test exercises: 🟡, with one concrete case per gap: `input → expected` and the test file it belongs in. Skip trivial getters, framework glue, one-off scripts. (b) Tests the change makes stale or wrong: assertions on old behavior, tests that now pass without checking anything. (c) Flaky patterns in touched tests: real clock, real network, unseeded randomness, order dependence. (d) Manual QA: from the change and the QA docs/spec, the scenarios a human must run that no automated test here covers. Report each as an `unverified:` item with steps and expected result.

<!-- Contains text modified by full-review from testing-strategy (anthropics/knowledge-work-plugins), Apache-2.0. See ../THIRD_PARTY_NOTICES.md. -->
