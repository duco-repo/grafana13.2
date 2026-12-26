# Source container builds

This source distribution is based on Grafana 13.2.1, with applicable security
backports through [13.2.9](../../CHANGELOG.md), embedded dashboard controls,
and theme adjustments.
The upstream license and copyright notices remain in place.

Build the default Linux image from the repository root using `Dockerfile`.
Pass `COMMIT_SHA`, `BUILD_BRANCH`, and `SOURCE_DATE_EPOCH` for reproducible
version metadata. `PLUGIN_LOCK_SHA256` can enforce the SHA-256 of
`packaging/container/plugins.lock` during installation.

The seven catalog plugins in the lock are installed under
`/usr/share/grafana/data/plugins-bundled`. Their lock and checksum are stored
under `/usr/share/grafana/plugin-lock`. Deployment operators should disable
runtime plugin installation and manage upgrades through reviewed image builds.

Version 13.2.1-e.4 updates the ClickHouse, Infinity, MQTT, PostgreSQL and
Prometheus plugins. Check the [plugin lock](plugins.lock) for exact versions.
If PostgreSQL connections previously relied on implicit home-directory files,
configure their credentials and certificates explicitly before upgrading.
The experimental plugin frontend sandbox is disabled in this release.

## Dependency patches

The [Yarn patch directory](../../.yarn/patches) is part of the build context.
Keep changes to the resolutions and lockfile together.

- Plugins share React Router 6 through the version 5 compatibility package.
  The patch for `@remix-run/router` 1.23.4 uses a linear scan for trailing
  slashes, normalizes path separators and checks redirects. When migrating
  the shared router, rerun [the compatibility tests](../../public/app/routes/routerCompatibility.test.tsx)
  and check both the browser and CommonJS entry points.
- The Promzard 2 patch restricts template parameter names to simple identifiers.
  Remove it when the release tooling drops that dependency or a fixed version
  is available. Version-only audits still report Promzard and React Router.
- The tar 8 adapters cover Levitate, Lerna, node-gyp and pacote. On changes to
  those packages, check file extraction, filtered streams and a local package
  round trip before publishing.

## Embedded host integration

The default bootstrap property is `window.__grafanaEmbedRuntime`. It accepts
`mode` (`dashboardEmbed` or `alertingEmbed`), `language`, `parentOrigin`, and
optional `panelMenuItems`. Runtime updates use `grafana:runtime:update`, and
panel actions are posted to the parent as `grafana:panel-menu-action`.
Messages must come from the configured parent window and origin. Embedded
metadata suppresses editing controls; server authorization remains mandatory.

Integrators can select protocol names at build time with these Docker arguments:

- `GRAFANA_EMBED_RUNTIME_PROPERTY`
- `GRAFANA_EMBED_RUNTIME_MESSAGE_TYPE`
- `GRAFANA_EMBED_PANEL_ACTION_MESSAGE_TYPE`

Each build selects one protocol. Keep deployment values, registry credentials,
customer identifiers, and operational evidence outside this public source tree.
