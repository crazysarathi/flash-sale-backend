FROM node:18-alpine

WORKDIR /notifier-service/src

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3004

CMD ["npm", "start"]
