# The API in a small image: docker compose up. Images are pinned by digest; Dependabot moves the pins forward.
FROM node:26.15.1-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e
WORKDIR /app
COPY package.json package-lock.json ./
# ESLint is an optional peer of the core and brings TypeScript: a server needs neither. A driver that you install stays.
# If a package of yours needs an optional one, such as sharp, take --omit=optional out.
RUN npm ci --omit=dev --omit=optional --ignore-scripts && npm cache clean --force
COPY src src
COPY bootstrap bootstrap
COPY database database
RUN mkdir storage && chown node:node storage
USER node
# Every interface of the container: compose.yaml publishes the port on this computer only.
ENV NODE_ENV=production APP_ENV=production APP_DEBUG=false HOST=0.0.0.0 PORT=8000
EXPOSE 8000
VOLUME /app/storage
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s CMD ["node", "-e", "fetch('http://127.0.0.1:' + process.env.PORT + '/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "src/main.ts"]
