# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-10

### Added

- First version of the Southern California Edison integration, created from the Gladys JavaScript template.
- SCE TOU-D-PRIME device: current price, rate period, peak flag and minutes to the next peak, with configurable prices.
- Scene triggers `peak_started` and `peak_ended`, scene action `get_current_rate`, and the `rate_status` dashboard widget.
- Manifest texts and documentation in English, French, German and Spanish; US-only (`countries`).

### Removed

- The template demo devices, weather provider and their tests.

[Unreleased]: https://github.com/gboulvin/gladys-southern-california-edison-sce/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-southern-california-edison-sce/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-southern-california-edison-sce/releases/tag/v1.1.0
