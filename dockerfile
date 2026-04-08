FROM node:22-alpine3.19

WORKDIR /usr/src/app

copy package.json ./
COPY package-lock.json ./

RUN npm install 

COPY . . 

EXPOSE 3000
