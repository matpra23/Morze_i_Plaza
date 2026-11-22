# Astro + @astrojs/node standalone (D2, E1-T10). Tunel Cloudflare łączy się z morzeiplaza-web:80.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
# CPU serwera (Core 2 Duo, bez x86-64-v2) nie uruchamia natywnego sharp, więc dokładamy wariant
# WebAssembly; `npm install --cpu=wasm32` przebudowałby drzewo zależności, stąd npm pack i tar (E1-S2).
RUN npm ci \
 && v=$(node -p "require('./package-lock.json').packages['node_modules/sharp'].version") \
 && npm pack --silent @img/sharp-wasm32@$v \
 && mkdir -p node_modules/@img/sharp-wasm32 \
 && tar -xzf img-sharp-wasm32-$v.tgz --strip-components=1 -C node_modules/@img/sharp-wasm32 \
 && rm img-sharp-wasm32-$v.tgz \
 && node -e "require('sharp')"
COPY . .
RUN npm run build

FROM node:24-alpine
RUN apk add --no-cache tini
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=80
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s CMD wget -qO /dev/null http://127.0.0.1:80/ || exit 1
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "dist/server/entry.mjs"]
