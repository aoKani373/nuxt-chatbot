FROM node:22-alpine AS build

ENV NODE_OPTIONS="--max_old_space_size=2048"

WORKDIR /app

COPY package.json pnpm-lock.yaml .npmrc ./

RUN corepack enable pnpm && pnpm install --frozen-lockfile

COPY . .

RUN corepack enable pnpm && pnpm build

FROM build AS production

WORKDIR /app

COPY --from=build /app/.output/ ./

ENV PORT=3000
ENV HOST=0.0.0.0

EXPOSE 3000

CMD ["node", "server/index.mjs"]