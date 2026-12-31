# Itinerary Tracker

SHELL := /bin/bash
.DEFAULT_GOAL := help

REMOTE       ?= origin
PAGES_BRANCH ?= gh-pages
APP_DIR      ?= src
BUILD_DIR    ?= build
PORT         ?= 8888

.PHONY: help serve deploy

help: ## Show this list of targets
	@echo ""
	@echo "Itinerary Tracker"
	@echo ""
	@echo "Available targets:"
	@echo ""
	@awk 'BEGIN {FS = ":.*## "}; /^[a-zA-Z0-9_.-]+:.*## / {printf "  %-10s  %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@echo ""

serve: ## Serve the PWA locally
	@test -f $(APP_DIR)/index.html || { echo "Build the PWA first ($(APP_DIR)/index.html is missing)."; exit 1; }
	@echo "Serving http://localhost:$(PORT)"
	python3 -m http.server $(PORT) --directory $(APP_DIR)

deploy: ## Publish the built PWA to GitHub Pages
	@REMOTE="$(REMOTE)" PAGES_BRANCH="$(PAGES_BRANCH)" BUILD_DIR="$(BUILD_DIR)" \
		bash scripts/deploy-pages.sh

