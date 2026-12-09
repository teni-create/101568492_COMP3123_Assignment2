FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm install --omit=dev
COPY src ./src
RUN mkdir -p uploads logs && chown -R node:node /app
USER node
EXPOSE 3000
CMD ["npm", "start"]
