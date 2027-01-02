Publishing to npm
==================

This project publishes the public npm package ``purpleair-matterbridge``.
Matterbridge is intentionally not included as a package dependency because the
plugin must use the host Matterbridge installation and its Matter.js instance.

Prerequisites
-------------

Before publishing, make sure:

* Node.js 20.19, 22.13, 24, or 26 is installed.
* npm is current enough for the selected Node.js release.
* You have publish access to the ``purpleair-matterbridge`` npm package.
* You are working from a clean checkout on the branch intended for release.
* The package version in ``package.json`` has not already been published.

Authenticate with npm using the interactive login flow:

.. code-block:: bash

   npm login
   npm whoami

Do not put an npm access token directly into a committed file or command line.
For CI, store the token in the repository or organization secret used by the
publishing workflow rather than printing it in logs.

Validate locally
----------------

Install the locked development dependencies and run the same checks used by
publication:

.. code-block:: bash

   npm ci
   npm run typecheck
   npm test
   npm run build
   npm run lint
   npm run format:check

The package ``prepublishOnly`` hook automatically runs ``clean``, ``typecheck``,
``test``, and ``build`` during ``npm publish``. Running the checks explicitly
first gives faster feedback and also runs lint and formatting checks, which are
not part of the publish hook.

Inspect the package before publishing:

.. code-block:: bash

   npm pack --dry-run
   npm publish --dry-run

Confirm that the output contains the intended ``dist`` files, README, license,
configuration examples, schema files, and platform/troubleshooting documents.
Do not expect Matterbridge or Matter.js to appear in the package dependencies.

Choose the version
------------------

npm versions are immutable: once a version is published, it cannot be reused
for different contents. This project follows SemVer-compliant Calendar
Versioning (CalSemVer): ``YYYY.M.D`` for stable releases and
``YYYY.M.D-<preid>.N`` (for example, ``2026.12.29-alpha.0``) for prereleases,
without leading zeroes.

Use the repository release helper so ``package.json``, ``package-lock.json``,
``purpleair-matterbridge.config.json``, and ``sphinx_docs_build/source/conf.py``
stay synchronized:

.. code-block:: bash

   ./release_tools/release.sh --verify 2026.12.29

For a prerelease, pass the full CalSemVer prerelease string:

.. code-block:: bash

   ./release_tools/release.sh --verify 2026.12.29-alpha.0

Review the generated version diff before committing and opening a release pull
request. If the version was changed manually instead, run
``npm install --package-lock-only`` and verify that ``package.json``,
``package-lock.json``, ``purpleair-matterbridge.config.json``, and
``sphinx_docs_build/source/conf.py`` all contain the same version.

Publish the package
-------------------

From the release commit, publish the public package:

.. code-block:: bash

   npm publish --access public

The ``publishConfig.access`` setting already declares public access, but the
explicit flag makes the intent clear. npm will run ``prepublishOnly`` before
uploading the tarball. If any typecheck, test, or build command fails, npm will
stop without publishing.

Verify the registry result:

.. code-block:: bash

   npm view purpleair-matterbridge version
   npm view purpleair-matterbridge@<version> dist.tarball
   npm install --prefix /tmp/matterbridge-package-test \
     purpleair-matterbridge@<version>

Use a fresh temporary install when checking the package contents. Do not test
only from the repository checkout, because local ``src`` files and development
dependencies can hide packaging mistakes.

Automated publication
---------------------

The ``Publish npm Package`` workflow in
``.github/workflows/publish_npm.yml`` publishes automatically when a GitHub
release is published (``release: [published]``). It also supports a manual
workflow dispatch. Before using it, configure npm trusted publishing for the
``carlkidcrypto/purpleair-matterbridge`` GitHub repository and select:

* workflow file: ``.github/workflows/publish_npm.yml``;
* GitHub environment: none; and
* package: ``purpleair-matterbridge``.

The workflow uses the GitHub Actions OIDC token and publishes with npm
provenance. It does not require an ``NPM_TOKEN`` repository secret. The
workflow installs the lockfile, links Matterbridge, and runs type checking,
tests, linting, formatting checks, and ``npm publish`` (which invokes
``prepublishOnly`` to build ``dist``) before uploading to npm.

To use the automated path, merge the version-bump pull request to ``main``,
then publish a GitHub release whose tag matches ``v<version>`` (or trigger
``Publish npm Package`` via **Actions > workflow_dispatch**):

.. code-block:: bash

   ./release_tools/release.sh --verify 2026.12.29

npm versions remain immutable, so a failed publication must be diagnosed and
rerun only when that version has not already reached the npm registry.

Release sequence
----------------

A recommended release sequence is:

#. Update code, tests, and documentation.
#. Run ``./release_tools/release.sh --verify <YYYY.M.D>`` to synchronize
   version metadata and run formatting, linting, type checking, tests, and the
   production build, then check ``npm pack --dry-run``.
#. Commit the version bump, open a pull request, and merge it into ``main``.
#. Create and publish the matching GitHub release (tag ``v<version>``).
#. Verify that the automated ``Publish npm Package`` workflow publishes the
   package with provenance (or run ``npm publish --access public`` manually if
   not using trusted publishing).
#. Allow the ``Sphinx Docs Build`` workflow to open the locked versioned docs
   pull request, and review and merge that pull request to preserve the
   released documentation snapshot.

If publishing manually instead of relying on ``Publish npm Package``, publish
the npm package before creating the GitHub release so the source tag and npm
registry do not temporarily describe different release states.

Troubleshooting
---------------

``You must be logged in to publish packages``
   Run ``npm login`` and verify the account with ``npm whoami``. Confirm that
   the account has publish access to the package name.

``403 Forbidden`` or ``cannot publish over previously published version``
   The version is already registered or the account lacks permission. Increase
   the package version; never overwrite a published version.

``npm publish`` fails during ``prepublishOnly``
   Run the failing command directly, such as ``npm run typecheck``, ``npm test``,
   or ``npm run build``. Fix the source or test failure and retry the same
   version only if npm did not publish it.

The package is not visible after a successful publish
   Check ``npm view purpleair-matterbridge@<version>`` against the public npm
   registry and verify that the install command uses the exact version.
