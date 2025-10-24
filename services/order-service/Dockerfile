FROM node:18-alpine

WORKDIR /order-service/src

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3003

CMD ["npm","run","start"]
