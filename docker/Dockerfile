FROM node:26-slim

ENV DEBIAN_FRONTEND=noninteractive \
    HOME=/data \
    UV_PYTHON_INSTALL_DIR=/opt/uv-python \
    PATH=/opt/plugin/node_modules/.bin:/opt/matterbridge/bin:/opt/logger-venv/bin:$PATH \
    NODE_ENV=production \
    PURPLEAIR_SETTINGS_FILE=/config/purpleair-settings.json

COPY --from=ghcr.io/astral-sh/uv:0.13.10 /uv /usr/local/bin/uv

RUN apt-get update \
    && apt-get install --yes --no-install-recommends ca-certificates \
    && node --version \
    && npm --version \
    && npx --version \
    && useradd --system --home-dir /data --create-home --shell /usr/sbin/nologin matterbridge \
    && mkdir -p /opt/plugin /opt/matterbridge /opt/logger-venv /opt/uv-python /data/logger \
    && chown -R matterbridge:matterbridge /opt/plugin /opt/matterbridge /opt/logger-venv /opt/uv-python /data \
    && chmod 0755 /usr/local/bin/uv \
    && rm -rf /var/lib/apt/lists/*

COPY docker/entrypoint.sh /usr/local/bin/docker-entrypoint
RUN sed -i 's/\r$//' /usr/local/bin/docker-entrypoint \
    && chmod 0755 /usr/local/bin/docker-entrypoint

USER matterbridge
WORKDIR /opt/plugin
COPY --chown=matterbridge:matterbridge package.json package-lock.json tsconfig.base.json tsconfig.build.json tsconfig.json vitest.config.ts ./
COPY --chown=matterbridge:matterbridge src ./src
COPY --chown=matterbridge:matterbridge docker/package.json /opt/matterbridge-package.json

RUN npm ci --include=dev --ignore-scripts \
    && matterbridge_version="$(node --input-type=commonjs --eval "console.log(require('/opt/matterbridge-package.json').dependencies.matterbridge)")" \
    && npm install --global --prefix /opt/matterbridge --omit=dev --ignore-scripts "matterbridge@${matterbridge_version}" \
    && mkdir -p node_modules \
    && ln -s /opt/matterbridge/lib/node_modules/matterbridge node_modules/matterbridge \
    && npm run build

COPY --chown=matterbridge:matterbridge docker/requirements.txt /opt/logger-requirements.txt

RUN uv venv --python 3.14 /opt/logger-venv \
    && uv pip install --python /opt/logger-venv/bin/python --no-cache --no-build --require-hashes --requirement /opt/logger-requirements.txt \
    && python_real="$(readlink -f /opt/logger-venv/bin/python3)" \
    && case "$python_real" in /data/*) echo "ERROR: python3 resolves inside /data volume: $python_real" >&2; exit 1 ;; esac \
    && python3 -c "import purpleair_data_logger.PurpleAirMatterDataLogger"

EXPOSE 5540/udp 5353/udp
VOLUME ["/data"]
ENTRYPOINT ["/usr/local/bin/docker-entrypoint"]
