# Nexus engineering guidelines

These instructions apply across the Nexus monorepo. Treat Nexus as a production-oriented, multi-tenant enterprise commerce and collaboration platform and an engineering learning project. Optimize for maintainability, security, reliability, observability, scalability, and testability without adding complexity before it is needed.

## Scope and architecture

- Add marketplace, seller and employee management, authorization, approvals, inventory, orders, payments, support, messaging, calls, and operations capabilities incrementally, only when requirements justify them.
- Keep applications and services independently buildable, testable, and deployable as they are implemented. Do not create speculative services, shared business libraries, or infrastructure.
- Use explicit boundaries, separation of concerns, high cohesion, low coupling, encapsulation, composition, and dependency inversion. Apply SOLID, DDD, and hexagonal architecture where domain complexity justifies them.
- Prefer API-first contracts and service-owned databases. Never access another service's database directly or create a distributed monolith.
- Apply DRY, KISS, and YAGNI pragmatically. Every abstraction or pattern must solve a real problem.
- Introduce Java, Spring Boot, Gradle, React, TypeScript, PostgreSQL, MongoDB, Redis, Kafka, Keycloak, WebSocket, WebRTC, Docker, Kubernetes, Terraform, Prometheus, Grafana, Loki, Tempo, and OpenTelemetry only when the relevant requirements warrant them.

## Backend

- Use Gradle multi-module organization with independent service build, test, and deployment boundaries; manage dependencies deliberately and remove unused ones.
- Name concepts clearly. Keep classes focused, controllers thin, and business rules independent of transport and persistence where practical.
- Distinguish API DTOs, domain models, and persistence representations when justified; do not expose database entities through public APIs.
- Prefer constructor injection, immutable types where practical, and suitable Java records, enums, and collections. Avoid unexplained magic values.
- Define transaction boundaries, centralized error handling, external-input validation, appropriate HTTP methods and status codes, and pagination, filtering, or sorting where required.
- Evolve public APIs with explicit contracts and backward compatibility when necessary; do not silently change contracts.

## Frontend

- Organize React and TypeScript applications in pnpm workspaces with strict TypeScript settings and feature-based boundaries.
- Keep independent applications independent. Extract shared packages only after genuine cross-application reuse appears.
- Separate presentation, business logic, API calls, and state management; avoid unnecessary global state, `any`, and premature component abstractions.
- Maintain consistent accessible, responsive UI and design tokens; handle loading, empty, error, and success states and use error boundaries where appropriate.
- Optimize rendering and networking based on measurements. Enforce authorization on the server, and scope client caches and state to prevent cross-tenant leakage.

## Distributed systems and data

- Define consistency requirements and business invariants before distributed workflows. Assume partial failures, concurrency, duplicate or reordered messages, and non-atomic cross-service operations.
- Evaluate idempotency, locking, sagas, transactional outbox, eventual consistency, retries with jitter, circuit breakers, timeouts, bulkheads, dead-letter queues, backpressure, rate limiting, cache invalidation and stampedes, graceful shutdown, replication and failover, leader fencing, and reconciliation as appropriate.
- State the assumptions and limitations behind any delivery or data-loss guarantee; do not claim exactly-once business processing or zero data loss without proof.
- Choose databases by access patterns. Use constraints and indexes to protect invariants, bound queries, avoid N+1 access, and inspect expensive execution plans.
- Version migrations; consider isolation, deadlocks, connection pools, rolling-deployment compatibility, backup, restore, and retention. Treat Redis and search indexes as derived or ephemeral unless deliberately designed otherwise.

## Security and tenancy

- Default to deny and use least privilege. Validate authentication separately from authorization; enforce ownership and tenant isolation at backend boundaries.
- Prevent cross-tenant exposure, privilege escalation, and unauthorized delegation. Never trust a client-supplied tenant ID without verification; use RBAC, ABAC, or relationship-based policies when required.
- Protect APIs from injection, broken access control, and abuse. Validate uploads and other external inputs, encrypt transport appropriately, and use established authentication and cryptography libraries.
- Manage secrets securely; never commit credentials, tokens, or keys or expose sensitive data in logs, errors, or API responses.
- Audit security-sensitive and financial operations, and define fail-closed authorization behavior when downstream dependencies or permission caches fail.

## Observability and operations

- Use structured JSON logs with consistent levels, trace/span/request references, context propagation through HTTP, Kafka, and asynchronous work, centralized exceptions, and meaningful error codes.
- Capture technical and business metrics, distributed traces, health/readiness/startup checks, dashboards, and actionable alerts as services are implemented.
- Make failures traceable to the service, business operation, cause, retryability, and final outcome without logging whole sensitive payloads or redundant stack traces.
- Keep business audit records separate from application logs. Never use unbounded tenant, user, or order identifiers as Prometheus labels.

## Testing and delivery

- Add meaningful unit, integration, contract, end-to-end, concurrency, security, regression, performance, recovery, and chaos tests as the corresponding risks arise.
- Cover happy, negative, boundary, and failure paths; use deterministic, independent tests with descriptive names that state the business invariant.
- Use Testcontainers where integration with real infrastructure matters. Do not mock the infrastructure behavior being tested, weaken assertions, or suppress failures to pass a build.
- Keep local development reproducible and deployment artifacts immutable and versioned. When introducing containers, pin dependency versions and prefer minimal, multi-stage, non-root images.
- Externalize environment configuration; set justified resource limits and probes. Add dependency-aware, path-based CI/CD and relevant quality, test, and security gates as code appears.
- Version infrastructure changes, plan safe rollouts and rollback, preserve deployment compatibility, and document operational, backup, and disaster-recovery procedures. Do not assume cloud or Kubernetes is needed for every task.

## Documentation and working discipline

- Prefer self-explanatory code. Comment only to explain non-obvious rationale, invariants, concurrency or security assumptions, trade-offs, and surprising edge cases; document public or complex contracts where useful.
- Maintain the README and architecture docs. For significant architectural decisions, write ADRs covering context, problem, alternatives, choice, rationale, trade-offs, consequences, and conditions for reconsideration.
- Before changes: inspect existing code and conventions, identify impacted boundaries and security/performance/concurrency/consistency concerns, propose a plan, explain significant trade-offs, and request approval for major architectural changes.
- During changes: keep edits focused and reviewable; preserve existing behavior and user changes; avoid unrelated refactoring, unapproved dependencies, silent contract or migration changes, and workarounds that conceal problems.
- After changes: review the diff, run relevant builds, format checks, and tests, assess security/correctness/performance, and report what changed, why, what passed, and what was not verified. Never claim unrun tests passed.
- For significant work, explain the problem, alternatives, trade-offs, failure and concurrency behavior, testing, observability, and how to describe the decision in an engineering interview.
- Do not initialize nested Git repositories, commit, push, or provision infrastructure without explicit approval.
