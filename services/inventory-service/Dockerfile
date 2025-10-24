FROM node:18-alpine

WORKDIR /inventory-service/src

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3002

CMD ["npm", "start"]
