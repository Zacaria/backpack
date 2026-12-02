# Base image for the Bagaj Harbor tasks: the production worker bundle on Miniflare.
# Built by ../build-image.sh; tasks add their own seed.json on top.
FROM node:22-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends python3 curl ripgrep && rm -rf /var/lib/apt/lists/*
WORKDIR /opt/bagaj
COPY package.json ./
RUN npm install --no-audit --no-fund --omit=dev
COPY worker/ worker/
COPY migrations/ migrations/
COPY server.mjs entrypoint.sh evallib.py ./
RUN chmod +x entrypoint.sh && echo '{}' > seed.json
WORKDIR /app
ENTRYPOINT ["/opt/bagaj/entrypoint.sh"]
CMD ["sleep", "infinity"]
