FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
COPY apps/worker/package.json ./apps/worker/package.json
COPY packages/learning/package.json ./packages/learning/package.json
COPY packages/curriculum/package.json ./packages/curriculum/package.json
RUN npm ci
COPY . .
RUN npm run build
FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4000
COPY --from=build /app/package*.json ./
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/web/package.json ./apps/web/package.json
COPY --from=build /app/apps/worker/package.json ./apps/worker/package.json
COPY --from=build /app/packages/learning/package.json ./packages/learning/package.json
COPY --from=build /app/packages/curriculum/package.json ./packages/curriculum/package.json
RUN npm ci --omit=dev
COPY --from=build /app/apps/api ./apps/api
COPY --from=build /app/packages ./packages
COPY --from=build /app/database ./database
COPY --from=build /app/curriculum/manifests ./curriculum/manifests
COPY --from=build /app/dist ./dist
USER node
EXPOSE 4000
CMD ["node","apps/api/server.mjs"]
