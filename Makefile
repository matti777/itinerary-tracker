# Itinerary Tracker

SHELL := /bin/bash
.DEFAULT_GOAL := help

REMOTE       ?= origin
PAGES_BRANCH ?= gh-pages
BUILD_DIR    ?= build
PORT         ?= 8080

.PHONY: help serve deploy

help: ## Show this list of targets
	@echo ""
	@echo "Itinerary Tracker"
	@echo ""
	@echo "Available targets:"
	@echo ""
	@awk 'BEGIN {FS = ":.*## "}; /^[a-zA-Z0-9_.-]+:.*## / {printf "  %-10s  %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@echo ""

serve: ## Serve the built PWA locally
	@test -f $(BUILD_DIR)/index.html || { echo "Build the PWA first ($(BUILD_DIR)/index.html is missing)."; exit 1; }
	@echo "Serving http://localhost:$(PORT)"
	python3 -m http.server $(PORT) --directory $(BUILD_DIR)

deploy: ## Publish the built PWA to GitHub Pages
	@REMOTE="$(REMOTE)" PAGES_BRANCH="$(PAGES_BRANCH)" BUILD_DIR="$(BUILD_DIR)" \
		bash scripts/deploy-pages.sh
