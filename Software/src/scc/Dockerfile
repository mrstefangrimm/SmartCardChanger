# Build and run image
# -------------------
# docker build -t scc .
# docker run -d --rm -p 4201:80 scc
# docker container list
# docker stop <container id>
# docker system prune -f

FROM node:26-alpine AS build

WORKDIR /usr/src/app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN npx ng build threeobject && npx ng build overlaybutton && npx ng build scc

FROM nginx:alpine

COPY --from=build /usr/src/app/dist/scc/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
