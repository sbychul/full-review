# spring axis

Kotlin or Java code on Spring. Only traps that come from Spring, JPA or Kotlin itself; plain logic bugs, auth holes and missing tests belong to other axes. Follow the change through controller → service → repository → config: most of these bugs sit between files. Read the build file first (Boot, Kotlin and Jackson versions, compiler plugins) and don't report behavior the project's version doesn't have.

**Proxies.** `@Transactional`, `@Async`, `@Cacheable`, `@Retryable` and method security do nothing when the method is called from its own class, is private, or runs from a constructor, `init` or `@PostConstruct`. Find the real call site. Kotlin classes and methods are final: without `kotlin("plugin.spring")` or an explicit `open`, Boot's default class proxies can't intercept them.

**Transactions**
- Writes that must succeed together sit in separate transactions, or in none.
- A checked exception (Kotlin throws them without declaring them) commits by default instead of rolling back.
- An exception caught inside the transaction: half the work commits, or the outer call fails with `UnexpectedRollbackException`.
- HTTP calls, mail, push or message publishing before commit: a rollback can't take them back, and a slow call holds a DB connection.
- An after-commit listener that writes without a new transaction; `readOnly = true` on a path that writes. Both can lose the change without an error.
- `@Async`, coroutines and new threads don't carry the transaction, security context or MDC.
- Read-modify-write on a balance, stock or counter with no `@Version`, lock or single `UPDATE`; check-then-insert with no unique constraint.
- A request, consumer or `@Scheduled` job that can run twice (retry, second instance) and would apply its effect twice.

**JPA**
- N+1: a lazy association touched in a loop, a mapper or JSON serialization. A collection fetch join combined with paging (pages in memory).
- `LazyInitializationException`: a lazy field read after the transaction ended, including from `toString`.
- `data class` entity, or `equals`/`hashCode` over mutable or lazy fields; missing `kotlin("plugin.jpa")`.
- Entity returned from a controller or bound from a request body.
- `@Modifying` bulk query followed by reads of the same, now stale, entities.
- `@Enumerated` without `EnumType.STRING`.
- Entity changed with no migration; a migration that was already applied edited; a `NOT NULL` column added without a default to a table with rows; a new filter or sort on a large table with no index.

**Web and config**
- `@Valid` missing on a request body; Kotlin constraints that land on the constructor parameter instead of the field (`@field:NotBlank`, depending on Kotlin version and flags).
- A missing JSON number or boolean that becomes `0` or `false` in a non-null Kotlin field (Jackson 2 default).
- Blocking calls (JPA, `RestTemplate`) on a WebFlux or coroutine event loop thread.
- Mutable state in a singleton bean.
- A property or bean that exists in one profile only and is missing in the one that ships.

**Kotlin.** `!!` or a Java platform type on a value from the DB, a request or a library; `lateinit` read before it is set; `runCatching` or a broad `catch` in a coroutine that swallows `CancellationException`.
