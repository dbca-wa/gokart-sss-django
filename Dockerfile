# syntax = docker/dockerfile:1

ARG BASE_IMAGE=ghcr.io/dbca-wa/docker-apps-dev:ubuntu_2604_base_python_node26

# ==============================================================================
# Builder: Build dependencies, Python virtualenv, frontend build, collectstatic
# ==============================================================================
FROM ${BASE_IMAGE} AS builder

LABEL maintainer="asi@dbca.wa.gov.au"
LABEL org.opencontainers.image.source="https://github.com/dbca-wa/gokart-sss-django"

ENV DEBIAN_FRONTEND=noninteractive \
    TZ=Australia/Perth \
    SECRET_KEY="ThisisNotRealKey" \
    SITE_DOMAIN='dbca.wa.gov.au' \
    DEFAULT_FROM_EMAIL='no-reply@dbca.wa.gov.au' \
    NOTIFICATION_EMAIL='no-reply@dbca.wa.gov.au' \
    NON_PROD_EMAIL='none@none.com' \
    PRODUCTION_EMAIL=False \
    EMAIL_INSTANCE='DEV'



# Install system build dependencies
RUN apt-get update && \
    apt-get upgrade -y && \
    apt-get install --no-install-recommends -y \
        bzip2 \
        ca-certificates \
        libcrypt-dev \
        unzip && \
    update-ca-certificates && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Setup non-root user
RUN groupadd -g 5000 oim && \
    useradd -g 5000 -u 5000 oim -s /bin/bash -d /app && \
    mkdir -p /app && \
    chown -R oim:oim /app

WORKDIR /app
USER oim

ENV VIRTUAL_ENV=/app/venv
ENV PATH=$VIRTUAL_ENV/bin:$PATH

# 1) Python dependencies with uv (cached until requirements.txt changes)
COPY --chown=oim:oim requirements.txt ./
RUN python3 -m venv $VIRTUAL_ENV && \
    uv pip install --no-cache -r requirements.txt

# 2) Frontend dependencies (cached until package*.json changes)
COPY --chown=oim:oim sss/frontend/sss/package.json sss/frontend/sss/package-lock.json ./sss/frontend/sss/
RUN cd /app/sss/frontend/sss && npm ci

# 3) Copy remaining application & frontend source code
COPY --chown=oim:oim manage.py gunicorn.ini uwsgi_prod.ini profile.py python-cron ./
COPY --chown=oim:oim packages ./packages
COPY --chown=oim:oim .git ./.git
COPY --chown=oim:oim sss ./sss

# 4) Build frontend assets and discard node_modules
RUN cd /app/sss/frontend/sss && \
    npm run build && \
    rm -rf node_modules && \
    npm cache clean --force

# 5) Collect static files
RUN touch /app/.env /app/rand_hash && \
    $VIRTUAL_ENV/bin/python manage.py collectstatic --noinput

# ==============================================================================
# Runtime: Clean runtime image with only production artifacts and venv
# ==============================================================================
FROM ${BASE_IMAGE} AS runtime

ARG IMAGE_TAG
ARG IMAGE_NAME

LABEL maintainer="asi@dbca.wa.gov.au"
LABEL org.opencontainers.image.source="https://github.com/dbca-wa/gokart-sss-django"

ENV DEBIAN_FRONTEND=noninteractive \
    TZ=Australia/Perth \
    SECRET_KEY="ThisisNotRealKey" \
    SITE_DOMAIN='dbca.wa.gov.au' \
    DEFAULT_FROM_EMAIL='no-reply@dbca.wa.gov.au' \
    NOTIFICATION_EMAIL='no-reply@dbca.wa.gov.au' \
    NON_PROD_EMAIL='none@none.com' \
    PRODUCTION_EMAIL=False \
    EMAIL_INSTANCE='DEV' \
    CONTAINER_IMAGE_TAG=${IMAGE_TAG} \
    CONTAINER_IMAGE_NAME=${IMAGE_NAME}

# Install runtime utilities & PDF generation tools needed by gokart
RUN apt-get update && \
    apt-get upgrade -y && \
    apt-get install --no-install-recommends -y \
        bzip2 \
        ca-certificates \
        pdftk \
        tzdata \
        unzip \
        wget && \
    apt-get remove --purge -y binutils rust-coreutils git mtr patch vim 2>/dev/null || true && \
    apt-get autoremove -y && \
    update-ca-certificates && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Run DBCA default script installer
RUN wget -q https://raw.githubusercontent.com/dbca-wa/wagov_utils/main/wagov_utils/bin/default_script_installer.sh -O /tmp/default_script_installer.sh && \
    chmod 755 /tmp/default_script_installer.sh && \
    /tmp/default_script_installer.sh && \
    rm -f /tmp/default_script_installer.sh

# Setup non-root user, timezone, and directories
RUN groupadd -g 5000 oim && \
    useradd -g 5000 -u 5000 oim -s /bin/bash -d /app && \
    mkdir -p /app/tmp /app/logs /container-config && \
    chmod 777 /app/tmp && \
    chown -R oim:oim /app /container-config && \
    ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

# Copy startup scripts to /app and symlink to / so either path works
COPY startup.sh pre_startup.sh /app/
RUN chmod 755 /app/startup.sh /app/pre_startup.sh && \
    ln -sf /app/startup.sh /startup.sh && \
    ln -sf /app/pre_startup.sh /pre_startup.sh

USER oim
WORKDIR /app

ENV VIRTUAL_ENV=/app/venv
ENV PATH=$VIRTUAL_ENV/bin:$PATH

# Copy built virtual environment and static assets from builder stage
COPY --from=builder --chown=oim:oim /app/venv /app/venv
COPY --from=builder --chown=oim:oim /app/staticfiles /app/staticfiles
COPY --from=builder --chown=oim:oim /app/manage.py /app/manage.py
COPY --from=builder --chown=oim:oim /app/gunicorn.ini /app/gunicorn.ini
COPY --from=builder --chown=oim:oim /app/uwsgi_prod.ini /app/uwsgi_prod.ini
COPY --from=builder --chown=oim:oim /app/profile.py /app/profile.py
COPY --from=builder --chown=oim:oim /app/python-cron /app/python-cron
COPY --from=builder --chown=oim:oim /app/sss /app/sss
COPY --from=builder --chown=oim:oim /app/packages /app/packages
COPY --from=builder --chown=oim:oim /app/.env /app/.env
COPY --from=builder --chown=oim:oim /app/rand_hash /app/rand_hash

# Cleanup with DBCA cleanup utility
USER root
RUN wget -q https://raw.githubusercontent.com/dbca-wa/wagov_utils/refs/heads/main/wagov_utils/bin/package_cleanup_2604.sh -O /tmp/package_cleanup_2604.sh && \
    chmod 755 /tmp/package_cleanup_2604.sh && \
    /tmp/package_cleanup_2604.sh && \
    rm -rf /tmp/* /var/lib/apt/lists/*
USER oim

EXPOSE 8080
HEALTHCHECK --interval=1m --timeout=5s --start-period=10s --retries=3 CMD ["wget", "-q", "-O", "-", "http://localhost:8080/"]
CMD ["/app/startup.sh"]