# Nexus

Nexus is an incremental, multi-tenant enterprise commerce and collaboration learning project. The backend has two runnable service shells with health checks, but no business APIs or persistence. The frontend has two independent React/TypeScript portal shells, but no business features or backend integration. Operational areas remain scaffolding; no infrastructure has been provisioned.

## Repository layout

- `nexus-backend/services/identity-service/` — standalone identity service shell (no authentication behavior yet).
- `nexus-backend/services/organization-service/` — standalone organization service shell (no organization behavior yet).
- Each service owns its Java source, configuration, and tests. Keep unit, integration, contract, and architecture tests beside the owning service as they become necessary.
- `nexus-backend/shared/` — reserved for proven technical reuse; do not put service-owned domain logic here. The Gradle wrapper, version catalog, and convention plugins in `nexus-backend/` centralize the toolchain, Spring Boot version, testing, and compilation checks. Add shared library modules explicitly only when needed.
- `nexus-frontend/apps/customer-portal/` — independent customer-facing React/TypeScript shell.
- `nexus-frontend/apps/seller-portal/` — independent seller-facing React/TypeScript shell.
- Each application owns its entry point, styles, tests, and static deployment output in `dist/`. Add feature-based code under its `src/features/` as capabilities arise. The pnpm workspace and catalog centralize tool and dependency versions, while the base TypeScript configuration enforces strict checking. `nexus-frontend/packages/` remains reserved for proven cross-app reuse; neither portal imports the other.
- `infrastructure/docker/` — local/container packaging; `kubernetes/` — orchestration manifests; `helm/` — deployment charts; `terraform/` — infrastructure definitions; `argocd/` — GitOps delivery configuration. Each remains empty until needed.
- `observability/prometheus/` — metrics; `grafana/` — dashboards; `loki/` — logs; `tempo/` — traces; `opentelemetry/` — telemetry collection and configuration; `alerting/` — alert policies.
- `testing/integration/` — cross-service and system integration; `e2e/` — end-to-end scenarios; `load/` — performance and capacity; `chaos/` — fault and recovery experiments. Reserve security testing here too when needed; service-local tests belong alongside each service.
- `docs/requirements/` — product requirements; `architecture/` — system designs; `adrs/` — decisions; `api-contracts/` — interface contracts; `runbooks/` — operations procedures.
- `.github/workflows/` — future independent, path-scoped CI/CD pipelines for affected applications and services.

## Backend commands

Requires Java 21. The included Gradle wrapper downloads Gradle 9.7.1 on first use; Gradle and Spring dependencies require network access when not cached. Run these commands from the repository root:

```sh
make -C nexus-backend build                                       # both services
make -C nexus-backend test SERVICE=identity-service               # one service
make -C nexus-backend build SERVICES="identity-service organization-service" # selected services
make -C nexus-backend start SERVICE=identity-service
make -C nexus-backend start                                        # both services
make -C nexus-backend stop SERVICE=identity-service
make -C nexus-backend restart SERVICES="identity-service organization-service"
```

`build`, `test`, `start`, `stop`, and `restart` accept `SERVICE=<name>` for one service, `SERVICES="<names>"` for a group, or neither for all. The Makefile builds executable jars before starting, waits for `/actuator/health`, and keeps PID and log files in ignored `nexus-backend/.run/`. It stops only a process matching the recorded service jar. Use `make -C nexus-backend stop` to shut down services launched by Make. Logs remain available under `.run/`.

For direct Gradle tasks, use the wrapper and the fully qualified service path:

```sh
./nexus-backend/gradlew -p nexus-backend :services:identity-service:build
./nexus-backend/gradlew -p nexus-backend :services:organization-service:test
./nexus-backend/gradlew -p nexus-backend build
PORT=9091 java -jar nexus-backend/services/identity-service/build/libs/identity-service.jar
```

The identity service defaults to port 8081 and the organization service to 8082. Set `IDENTITY_SERVICE_PORT` and `ORGANIZATION_SERVICE_PORT` for Make-managed processes, or `PORT` for a direct jar/`bootRun` invocation. `ORGANIZATION_SERVICE_URL` and `IDENTITY_SERVICE_URL` are externalized configuration properties for future outbound calls; no service-to-service calls exist yet. Both services can build, test, and run alone. The executable `bootJar` for each service is its independent deployable artifact; deployment manifests and containers are not part of this setup. The existing tests verify each service's health endpoint without starting the other service. Add service-specific integration/contract/architecture tests in that service and reserve root `testing/` for tests spanning service boundaries.

## Frontend commands

Requires Node.js 22.12+ and Corepack. Run commands from `nexus-frontend/` so Corepack uses the pinned pnpm version in `package.json`. The initial install needs network access when dependencies are not cached.

```sh
cd nexus-frontend
corepack pnpm install --frozen-lockfile
corepack pnpm build
corepack pnpm test
corepack pnpm typecheck
corepack pnpm --filter @nexus/customer-portal build
corepack pnpm --filter @nexus/seller-portal test
corepack pnpm --filter @nexus/customer-portal dev   # local port 5173
corepack pnpm --filter @nexus/seller-portal dev     # local port 5174, separate terminal
```

Each app can build and test without the other and produces its own static assets in `apps/<portal>/dist/`. Serve those assets with a static host when deployment is introduced; the Vite development server is not a production server. Use `--port <port>` after `dev` to override a local development port. No routing, authentication, API client, tenant state, or shared package has been invented. When API integration is added, configure its public base URL per application and keep credentials out of client builds; authorization and tenant isolation must be enforced by the backend.

Empty directories contain `.gitkeep` placeholders solely so Git can retain the proposed layout. See [AGENTS.md](AGENTS.md) for ongoing engineering guidelines and [CLAUDE.md](CLAUDE.md) for the Claude instruction pointer. No nested Git repositories are used.
