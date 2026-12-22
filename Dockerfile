# The API in a small image: docker compose up. Images are pinned by digest; Dependabot moves the pins forward.
FROM oven/bun:1.5.0-slim@sha256:87bb0c95059d336a4f0eeb75385e4035a6027e7323ac0d91587c2fa83e44123d AS packages
WORKDIR /app
COPY package.json bun.lock ./
COPY vendor vendor
RUN bun install --frozen-lockfile --production --ignore-scripts

FROM node:26.15.1-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e
WORKDIR /app
COPY --from=packages /app/node_modules node_modules
COPY package.json ./
COPY src src
COPY routes routes
COPY database database
RUN mkdir storage && chown node:node storage
USER node
# Every interface of the container: compose.yaml publishes the port on this computer only.
ENV NODE_ENV=production APP_ENV=production APP_DEBUG=false HOST=0.0.0.0 PORT=8000
EXPOSE 8000
VOLUME /app/storage
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s CMD ["node", "-e", "fetch('http://127.0.0.1:' + process.env.PORT + '/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "src/main.ts"]
