# simplify axis

Over-engineering only, tags from `ponytail-review`: `delete:` dead or speculative code; `stdlib:` hand-rolled stdlib; `native:` dependency doing what the platform does; `reuse:` duplicate of an existing repo helper (name its path); `yagni:` one-impl interface, unused config, one-caller layer; `shrink:` same logic in fewer lines. Put the tag at the start of the problem text. A new dependency used for a few lines' worth of work → `native:`/`stdlib:`. Correctness/security out of scope. A small smoke test is never bloat.

<!-- Finding tags modified from ponytail-review (ponytail 4.12.0), MIT, Copyright (c) 2026 DietrichGebert. See ../THIRD_PARTY_NOTICES.md. -->
