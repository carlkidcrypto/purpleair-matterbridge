======================
purpleair-matterbridge
======================

Matterbridge plugin that exposes PurpleAir Matter JSON as bridged Matter air
quality sensors.

.. image:: https://img.shields.io/github/actions/workflow/status/carlkidcrypto/purpleair-matterbridge/tests.yml?branch=main&style=flat-square&label=Tests
   :target: https://github.com/carlkidcrypto/purpleair-matterbridge/actions/workflows/tests.yml
   :alt: Tests

.. image:: https://img.shields.io/github/actions/workflow/status/carlkidcrypto/purpleair-matterbridge/sphinx_build.yml?branch=main&style=flat-square&label=Sphinx%20Docs
   :target: https://github.com/carlkidcrypto/purpleair-matterbridge/actions/workflows/sphinx_build.yml
   :alt: Sphinx Docs

.. image:: https://sonarcloud.io/api/project_badges/measure?project=carlkidcrypto_purpleair-matterbridge&metric=alert_status
   :target: https://sonarcloud.io/summary/new_code?id=carlkidcrypto_purpleair-matterbridge
   :alt: Quality Gate Status

.. image:: https://sonarcloud.io/api/project_badges/measure?project=carlkidcrypto_purpleair-matterbridge&metric=security_rating
   :target: https://sonarcloud.io/summary/new_code?id=carlkidcrypto_purpleair-matterbridge
   :alt: Security Rating

.. image:: https://sonarcloud.io/api/project_badges/measure?project=carlkidcrypto_purpleair-matterbridge&metric=sqale_rating
   :target: https://sonarcloud.io/summary/new_code?id=carlkidcrypto_purpleair-matterbridge
   :alt: Maintainability Rating

.. image:: https://img.shields.io/npm/v/purpleair-matterbridge?style=flat-square
   :target: https://www.npmjs.com/package/purpleair-matterbridge
   :alt: npm Version

.. image:: https://img.shields.io/npm/dm/purpleair-matterbridge?style=flat-square
   :target: https://www.npmjs.com/package/purpleair-matterbridge
   :alt: npm Downloads

.. image:: https://img.shields.io/github/actions/workflow/status/carlkidcrypto/purpleair-matterbridge/publish_npm.yml?branch=main&style=flat-square&label=npm%20Publish
   :target: https://github.com/carlkidcrypto/purpleair-matterbridge/actions/workflows/publish_npm.yml
   :alt: npm Publish

.. image:: https://img.shields.io/github/actions/workflow/status/carlkidcrypto/purpleair-matterbridge/build_and_publish_docker_images.yml?branch=main&style=flat-square&label=Docker%20Images
   :target: https://github.com/carlkidcrypto/purpleair-matterbridge/actions/workflows/build_and_publish_docker_images.yml
   :alt: Docker Images

.. image:: https://img.shields.io/node/v/purpleair-matterbridge?style=flat-square
   :target: https://www.npmjs.com/package/purpleair-matterbridge
   :alt: Node.js Version

.. image:: https://img.shields.io/github/license/carlkidcrypto/purpleair-matterbridge?style=flat-square
   :target: LICENSE
   :alt: License

Requirements
============

- Node.js 20.19, 22.13, 24, or 26
- Matterbridge 3.10.0 or newer
- A running PurpleAir Matter feed, normally
  ``http://127.0.0.1:9855/matter/sensors``
- IPv6 and mDNS connectivity for Matter commissioning

Install From npm
================

Install the package into the Matterbridge home directory:

.. code-block:: bash

   npm install --prefix "$HOME/.matterbridge" purpleair-matterbridge

Register it with Matterbridge:

.. code-block:: bash

   "$HOME/.local/bin/matterbridge" \
   	--add "$HOME/.matterbridge/node_modules/purpleair-matterbridge"

Registration persists. Start the bridge with:

.. code-block:: bash

   "$HOME/.local/bin/matterbridge" --bridge \
   	--vendorName "PurpleAir" \
   	--productName "Purple Air Matter bridge" \
   	--novirtual \
   	--nosudo

Local Development
=================

``npm run dev:link`` links the locally installed Matterbridge package without
adding Matterbridge or Matter.js to this package's dependencies. This preserves
the single Matter.js instance required by Matterbridge.

For a local plugin registration, run Matterbridge from the repository parent:

.. code-block:: bash

   "$HOME/.local/bin/matterbridge" --add ./purpleair-matterbridge

Docker
======

The combined Matterbridge and ``purpleair_data_logger`` container files are in
`docker <docker>`__. The image is based on ``node:26-slim`` (Node.js 26) and
uses host networking so Matter mDNS and UDP traffic can reach the local network.
Build and start it from this directory:

.. code-block:: bash

   ./docker/spinup.sh --local --settings-file /absolute/path/to/sensors.json

The script requires exactly one logger mode. Use ``--local`` when the settings
file contains local sensor network addresses, and use ``--remote`` when it
contains PurpleAir API credentials. The settings file is mounted read-only at
``/config/purpleair-settings.json``.

.. code-block:: bash

   ./docker/spinup.sh --local --settings-file ./sensors.json

If the host has Docker bridge or virtual Ethernet interfaces, identify the
real LAN interface with ``ip -brief address`` and pass it explicitly:

.. code-block:: bash

   ./docker/spinup.sh --local \
   	--mdns-interface eth0 \
   	--settings-file /absolute/path/to/sensors.json

The interface name is host-specific; common names include ``eth0``, ``enp3s0``,
and ``wlan0``. Do not select ``docker0``, ``br-*``, or ``veth*`` for Matter mDNS.

It builds the image, removes orphaned Compose containers, and prints the
resulting container status. It can be run from any directory inside the
repository.

To update an existing installation from a published image without building
locally, use ``docker/update_pa_matterbridge.sh``. It defaults to the Docker Hub
repository ``carlkidcrypto/purpleair-matterbridge-images`` and the currently
newest published immutable image tag:

.. code-block:: bash

   ./docker/update_pa_matterbridge.sh \
   	--local \
   	--settings-file /absolute/path/to/sensors.json

When ``--image-tag`` is omitted, the script queries Docker Hub and selects the
newest generated immutable tag. Pass ``--image-tag TAG`` for a specific image.
The automatic lookup applies to Docker Hub repositories; pass an explicit tag
when using another registry. The script pulls the selected image, stops and removes the existing
``purpleair-matterbridge`` container, then starts it with host networking,
persistent named volumes, and the settings file mounted read-only.
The Matterbridge home, including its commissioning identity, is stored in the
``matterbridge-data`` volume. Replacing the container or pulling a new immutable
image does not reset pairing state.

Watch the updated container
---------------------------

The update script uses the stable container name
``purpleair-matterbridge``. Check its status and follow its live logs with:

.. code-block:: bash

   docker ps --filter 'name=^/purpleair-matterbridge$'
   docker logs --tail 200 -f purpleair-matterbridge

Press ``Ctrl+C`` to stop following the logs; it does not stop the container. To
inspect the selected image, network mode, mounts, and environment:

.. code-block:: bash

   docker inspect purpleair-matterbridge
   docker inspect --format '{{.Config.Image}} {{.HostConfig.NetworkMode}}' purpleair-matterbridge

For a shorter live window, use ``--since``, for example:

.. code-block:: bash

   docker logs --since 10m -f purpleair-matterbridge

Use ``docker start purpleair-matterbridge`` or
``docker restart purpleair-matterbridge`` after a manual stop. Normal restarts
preserve the named Matterbridge and logger volumes.
For example, to use a specific immutable Docker Hub image tag:

.. code-block:: bash

   ./docker/update_pa_matterbridge.sh \
   	--image-repository 'carlkidcrypto/purpleair-matterbridge-images' \
   	--local \
   	--image-tag '1.0.0-35eb4068220a-123456789-1' \
   	--settings-file /absolute/path/to/sensors.json

Matter pairing and factory reset
--------------------------------

On the first startup, Matterbridge prints its pairing QR code and numerical
pairing code to the container log. Follow the live output with:

.. code-block:: bash

   docker logs --tail 200 -f purpleair-matterbridge

Commission the bridge with either code. The commissioning identity remains in
the ``matterbridge-data`` volume across restarts, image pulls, and container
replacement. Do not remove that volume unless you intentionally want to lose
the pairing state.

To deliberately erase all Matterbridge commissioning and registered-plugin
state, pass ``--fdr`` for one startup operation. The script stops the existing
container, runs Matterbridge's supported ``--factoryreset`` command against the
persistent volume, and starts a clean instance that prints new pairing codes:

.. code-block:: bash

   ./docker/spinup.sh --local --fdr --settings-file /absolute/path/to/sensors.json

   ./docker/update_pa_matterbridge.sh \
   	--local \
   	--fdr \
   	--settings-file /absolute/path/to/sensors.json

Factory reset is destructive and invalidates all existing controller pairings.
Normal startup and image updates leave the commissioning state untouched.

Use ``--local`` for a settings file containing a local sensor address, or
``--remote`` for a settings file containing PurpleAir API credentials:

.. code-block:: bash

   ./docker/spinup.sh --remote --settings-file /absolute/path/to/remote-sensors.json

The logger mode is passed into the container as ``PURPLEAIR_LOGGER_MODE``; the
entrypoint maps it to the corresponding PurpleAir logger option. Do not set
``LOGGER_ARGS`` manually. The combined image starts the logger first, registers
the plugin once, and then starts the long-running Matterbridge process.

The image intentionally uses Node.js 26 because that is the configured image
runtime and it is supported by this project. Matterbridge may log an advisory
message recommending Node.js 24 LTS; that message does not indicate a startup
failure.

The ``matterbridge-data`` volume stores Matterbridge commissioning and runtime
state. The ``logger-data`` volume stores logger data. Both volumes survive normal
restarts, image updates, and container replacement.

Configuration
=============

The example configuration is in
`purpleair-matterbridge.config.json <purpleair-matterbridge.config.json>`_, with
its schema in
`purpleair-matterbridge.schema.json <purpleair-matterbridge.schema.json>`_.
The default feed URL is ``http://127.0.0.1:9855/matter/sensors``.

Each accepted sensor receives a stable Matter identity of
``purpleair-<sensor_index>``. MAC-based display names use the final three MAC
octets, for example ``purple-air-84-a1-4b``.

Verify the image from WSL
-------------------------

The container build uses the ``node:26-slim`` base image (Node.js 26), the latest npm and npx
available for that Node release, the Matterbridge version pinned in
``docker/package.json``, and the ``purpleair-data-logger`` version pinned in
``docker/requirements.txt`` on Python 3.14. When Docker Desktop's Linux engine is
unavailable, use the Docker Engine installed inside WSL:

.. code-block:: bash

   cd REPOSITORY_ROOT

   docker build \
   	--progress=plain \
   	-f docker/Dockerfile \
   	-t purpleair-matterbridge:logger-2026.12.29a0 .

The build output should show the Matterbridge TypeScript build completing and
the logger package being installed. Verify the generated image and the
published logger module with:

.. code-block:: bash

   docker image inspect purpleair-matterbridge:logger-2026.12.29a0

   docker run --rm \
   	--entrypoint /opt/logger-venv/bin/python \
   	purpleair-matterbridge:logger-2026.12.29a0 \
   	-c 'import importlib.metadata as m; print(m.version("purpleair-data-logger"))'

The final command should print:

.. code-block:: text

   2026.12.29a0

Published image tags
--------------------

The Docker publishing workflow targets
``carlkidcrypto/purpleair-matterbridge-images`` on Docker Hub and
``ghcr.io/carlkidcrypto/purpleair-matterbridge`` on GHCR. Each build publishes
one immutable tag to both registries.
The immutable tag contains the package version, commit, GitHub run ID, and run
attempt, for example:

.. code-block:: text

   1.0.0-35eb4068220a-123456789-1

The update script discovers the newest Docker Hub tag automatically when no
tag is supplied. Use the complete generated tag explicitly when
reproducibility is required.

Documentation
=============

The Sphinx source and build system are in
`sphinx_docs_build <sphinx_docs_build>`_. Build the strict HTML documentation
locally from WSL or Linux with:

.. code-block:: bash

   cd sphinx_docs_build
   python3 -m pip install -r requirements.txt
   make clean
   make html SPHINXOPTS="-W"

The output is written to ``docs/html/`` and is ignored by Git. The
``Sphinx Docs Build`` workflow builds and deploys the site to GitHub Pages for
pushes to ``main`` and manual workflow runs. When a GitHub release is published,
the workflow also builds that release tag and prepares a versioned
``docs/html_<tag>/`` snapshot plus a landing-page link in an automated pull
request. Those versioned directories are intentionally tracked so released
documentation remains locked as the project changes.

The ``Docs Continuous Improvement`` Agentic Workflow runs every 3 days to
review source documentation for focused corrections and opens a draft PR on
the ``automation/docs-continuous-improvement`` branch. It excludes generated
HTML and runtime changes; manual runs are available from the Actions tab.

Testing And Publishing
======================

The package is configured for public npm access. From a clean checkout, install
the locked dependencies and run the release checks:

.. code-block:: bash

   npm ci
   npm run typecheck
   npm test
   npm run build
   npm run lint
   npm run format:check
   npm pack --dry-run
   npm publish --dry-run

Before the first publication, authenticate and verify the npm account:

.. code-block:: bash

   npm login
   npm whoami

For a new CalSemVer release (``YYYY.M.D`` or ``YYYY.M.D-<preid>.N``), update
all synchronized version files with ``release_tools/release.sh``, commit the
bump in a pull request, and merge it to ``main``:

.. code-block:: bash

   ./release_tools/release.sh --verify 2026.12.29
   # or for a prerelease:
   ./release_tools/release.sh --verify 2026.12.29-alpha.0

To publish manually from the release commit, run ``npm publish``. The
``prepublishOnly`` hook automatically cleans and rebuilds ``dist``, typechecks,
and runs the tests before npm uploads anything:

.. code-block:: bash

   npm publish --access public
   npm view purpleair-matterbridge version

The ``Publish npm Package`` workflow also publishes automatically when a GitHub
release is published (and supports manual ``workflow_dispatch``). Configure npm
trusted publishing for ``.github/workflows/publish_npm.yml`` first, then merge
the version bump and publish a GitHub release for the matching tag. The
workflow runs the release checks, publishes with npm provenance, and does not
require an ``NPM_TOKEN`` secret.

Published npm versions are immutable. Never reuse a version that has already
been published. The complete maintainer runbook, including prereleases,
registry verification, package inspection, release ordering, and troubleshooting
is in `npm-publishing.rst <sphinx_docs_build/source/npm-publishing.rst>`_.

When a GitHub release is published, the ``Update Changelog`` workflow
generates ``CHANGELOG.md`` with ``git-chglog`` and opens or updates a pull request
on the ``automation/update-changelog`` branch. It can also be run manually from
the Actions tab with an optional release tag. The workflow ignores timestamp-
only changes and is limited to changelog updates.

The ``Auto Update Release Notes`` Agentic Workflow also formats the GitHub release
body with npm and Docker installation details, grouped commit summaries, and a
comparison link. It supports manual backfills; releases containing
``<!-- PROTECTED -->`` are left unchanged.

See `Software-Requirements.rst <Software-Requirements.rst>`_ for normative behavior,
`PLATFORMS-TESTED.md <PLATFORMS-TESTED.md>`_ for controller results and the
Google Home measurement limitation, and
`TROUBLESHOOTING-LINUX.md <TROUBLESHOOTING-LINUX.md>`_ for native Linux
firewall, IPv6, mDNS, and commissioning procedures. See
`TROUBLESHOOTING-WINDOWS-WSL.md <TROUBLESHOOTING-WINDOWS-WSL.md>`_ for Windows/WSL
commissioning and logging procedures.

Star History
------------

.. image:: https://api.star-history.com/chart?repos=carlkidcrypto/purpleair-matterbridge&type=date&legend=bottom-right
   :alt: Star History Chart
   :target: https://www.star-history.com/?repos=carlkidcrypto%2Fpurpleair-matterbridge&type=date&legend=bottom-right
