SERVICES ?= identity-service organization-service
SELECTED := $(if $(SERVICE),$(SERVICE),$(SERVICES))
AVAILABLE := identity-service organization-service

ifneq ($(strip $(filter-out $(AVAILABLE),$(SELECTED))),)
$(error Unknown service in $(SELECTED); choose from $(AVAILABLE))
endif
ifeq ($(strip $(SELECTED)),)
$(error Select at least one service)
endif

GRADLE := ./gradlew
TASKS = $(foreach service,$(SELECTED),:services:$(service):$(1))
IDENTITY_SERVICE_PORT ?= 8081
ORGANIZATION_SERVICE_PORT ?= 8082

.PHONY: build test start stop restart

build:
	$(GRADLE) $(call TASKS,build)

test:
	$(GRADLE) $(call TASKS,test)

start:
	$(GRADLE) $(call TASKS,bootJar)
	@mkdir -p .run
	@set -eu; for service in $(SELECTED); do \
		jar="$(CURDIR)/services/$$service/build/libs/$$service.jar"; \
		pid_file=".run/$$service.pid"; \
		if [ -f "$$pid_file" ]; then \
			pid=$$(<"$$pid_file"); \
			if kill -0 "$$pid" 2>/dev/null; then \
				case "$$(ps -p "$$pid" -o command=)" in *" -jar $$jar"*) printf '%s already running (PID %s)\n' "$$service" "$$pid"; continue ;; \
				*) printf 'PID file for %s belongs to another process\n' "$$service" >&2; exit 1 ;; esac; \
			fi; \
		fi; \
		case "$$service" in identity-service) port="$(IDENTITY_SERVICE_PORT)" ;; organization-service) port="$(ORGANIZATION_SERVICE_PORT)" ;; esac; \
		PORT="$$port" nohup java -jar "$$jar" > ".run/$$service.log" 2>&1 < /dev/null & \
		pid=$$!; printf '%s\n' "$$pid" > "$$pid_file"; \
		ready=0; for attempt in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30; do \
			if ! kill -0 "$$pid" 2>/dev/null; then break; fi; \
			if curl -fsS "http://localhost:$$port/actuator/health" 2>/dev/null | grep -q '"status":"UP"'; then ready=1; break; fi; \
			sleep 1; \
		done; \
		if [ "$$ready" -ne 1 ]; then printf '%s failed to become healthy; see .run/%s.log\n' "$$service" "$$service" >&2; exit 1; fi; \
		printf '%s ready on port %s (PID %s)\n' "$$service" "$$port" "$$pid"; \
	done

stop:
	@set -eu; for service in $(SELECTED); do \
		pid_file=".run/$$service.pid"; \
		if [ ! -f "$$pid_file" ]; then printf '%s not running\n' "$$service"; continue; fi; \
		pid=$$(<"$$pid_file"); \
		if ! kill -0 "$$pid" 2>/dev/null; then rm "$$pid_file"; printf '%s already stopped\n' "$$service"; continue; fi; \
		jar="$(CURDIR)/services/$$service/build/libs/$$service.jar"; \
		case "$$(ps -p "$$pid" -o command=)" in *" -jar $$jar"*) kill "$$pid" ;; \
		*) printf 'Refusing to stop PID %s: it is not %s\n' "$$pid" "$$service" >&2; exit 1 ;; esac; \
		for attempt in 1 2 3 4 5 6 7 8 9 10; do \
			if ! kill -0 "$$pid" 2>/dev/null; then break; fi; \
			sleep 1; \
		done; \
		if kill -0 "$$pid" 2>/dev/null; then printf '%s did not stop; PID %s retained\n' "$$service" "$$pid" >&2; exit 1; fi; \
		rm "$$pid_file"; printf '%s stopped\n' "$$service"; \
	done

restart:
	@$(MAKE) stop SERVICE="$(SERVICE)" SERVICES="$(SERVICES)"
	@$(MAKE) start SERVICE="$(SERVICE)" SERVICES="$(SERVICES)"
