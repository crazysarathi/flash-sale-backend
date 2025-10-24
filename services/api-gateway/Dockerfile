FROM node:18-alpine

WORKDIR /api-gateway/src

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
