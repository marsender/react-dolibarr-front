# react-dolibarr-front

![CI](https://github.com/marsender/react-dolibarr-front/workflows/CI/badge.svg)

## Description

This project is a React-based frontend for the Dolibarr ERP & CRM software. It communicates with the Dolibarr API to provide a modern and responsive user interface.

## Requirements

This project require the following to get started:

- node
- a Dolibarr instance with api enabled

## Install

Clone [React dolibarr front repository](https://github.com/marsender/react-dolibarr-front)

```bash
git clone https://github.com/marsender/react-dolibarr-front.git
cd react-dolibarr-front
```

Install dependencies

```bash
npm install
```

Adjust env file

```bash
cp .env .env.local
nano .env.local
```

## Build for dev

```bash
npm run dev
```

Open the app in your browser http://react-dolibarr-front.localhost:9011/

## Build for prod

```bash
npm run build
npm run preview
```

Open the app in your browser http://react-dolibarr-front.localhost:4174/

## Deploy

On the server, as the user who runs pm2. The first time, once `.env.local` is set:

```bash
npm ci
npm run build
pm2 start pm2.config.cjs
pm2 save
```

Then for each deploy (pull, install, build, restart, check that `SITE_URL` serves the new build):

```bash
cmd/deploy.sh
```

## Lint code

```bash
npm run lint
```

## Finds and fixes unused dependencies, exports and files

```bash
npm run knip
```

## Run tests

```bash
npm run test
```
