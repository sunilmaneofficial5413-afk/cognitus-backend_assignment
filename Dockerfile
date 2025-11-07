FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

EXPOSE 4001   # change port for the respective service (user: 4001, order: 4002, notification: 4003)

CMD ["npm", "run", "start"]
