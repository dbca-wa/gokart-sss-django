# syntax = docker/dockerfile:1

ARG BASE_IMAGE=ghcr.io/dbca-wa/gokart-sss-django:latest
FROM ${BASE_IMAGE}

LABEL maintainer="asi@dbca.wa.gov.au"
LABEL org.opencontainers.image.source="https://github.com/dbca-wa/gokart-sss-django"

USER root

ENV DEBIAN_FRONTEND=noninteractive \
    TZ=Australia/Perth

# ------------------------------------------------------------------------------
# 1. Handy Dev Packages (no sudo, no secondary APT Python versions)
# ------------------------------------------------------------------------------
RUN apt-get update && \
    apt-get upgrade -y && \
    apt-get install --no-install-recommends -y \
        # Compilers & Dev headers
        build-essential \
        libpq-dev \
        patch \
        # VCS & SSH
        git \
        openssh-client \
        # Database tools
        postgresql-client \
        # Network diagnostics
        curl \
        dnsutils \
        iputils-ping \
        net-tools \
        wget \
        # Process & system monitors
        htop \
        procps \
        strace \
        # Terminal productivity & multiplexers
        bash-completion \
        jq \
        less \
        nano \
        screen \
        tmux \
        tree \
        vim-tiny \
        # System utilities
        graphviz \
        openssl \
        zip && \
    # Convenient vim alias for vim.tiny (no python dependency)
    ln -s /usr/bin/vim.tiny /usr/local/bin/vim && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# ------------------------------------------------------------------------------
# 2. Python dev tooling inside virtualenv using uv
# ------------------------------------------------------------------------------
ENV VIRTUAL_ENV=/app/venv
ENV PATH=$VIRTUAL_ENV/bin:$PATH

RUN uv pip install --no-cache \
    pydot \
    ipython \
    ipdb \
    debugpy

# ------------------------------------------------------------------------------
# 3. Dev Shell Prompt
# ------------------------------------------------------------------------------
# Set developer prompt (red "dev:" tag with path)
RUN printf '%s\n' \
    "export PS1='\[\e[;31m\]dev:\[\e[m\] \[\e[;32m\]\u\[\e[m\]:\[\e[;34m\]\W\[\e[m\] \$ '" \
    >> /etc/bash.bashrc

# ------------------------------------------------------------------------------
# 4. Dev Users & Non-Root Permissions
# ------------------------------------------------------------------------------
# Set up Linux container user (UID: 200000, GID: 20000)
RUN groupadd -g 20000 container 2>/dev/null || true && \
    useradd -g 20000 -u 200000 container -s /bin/bash -m 2>/dev/null || true && \
    cp /root/.bashrc /root/.profile /home/container/ 2>/dev/null || true && \
    chown -R container:container /home/container

# Ensure non-root users can write to /app, install pip packages into venv, and write to /tmp
RUN chown -R oim:oim /app && \
    chmod -R 775 /app && \
    chmod -R 775 /app/venv && \
    chmod 1777 /tmp /app/tmp

WORKDIR /app
USER oim

EXPOSE 8080
HEALTHCHECK --interval=1m --timeout=5s --start-period=10s --retries=3 CMD ["wget", "-q", "-O", "-", "http://localhost:8080/"]
CMD ["/startup.sh"]