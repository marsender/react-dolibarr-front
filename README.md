# react-dolibarr-front

![CI](https://github.com/marsender/react-dolibarr-front/workflows/CI/badge.svg)

## Description

This project is a React-based frontend for the Dolibarr ERP & CRM software. It communicates with the Dolibarr API to provide a modern and responsive user interface.

## Requirements

| Tool     | Recommended | Notes                                        |
| -------- | ----------- | -------------------------------------------- |
| Node.js  | 24 LTS      | `^22.18` or `>=24.11`                        |
| npm      | 11          | bundled with Node.js 24                      |
| Dolibarr | 24          | with the REST API module enabled             |
| pm2      | latest      | only to deploy with `cmd/deploy.sh`          |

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

Create your local settings (`.env.local` is ignored by git, never put your own values in `.env`)

```bash
cp .env .env.local
```

| Variable    | Description                                                  | Example                                       |
| ----------- | ------------------------------------------------------------ | --------------------------------------------- |
| `LOCAL_URL` | Address the dev server listens on                            | `http://localhost:9011/`                      |
| `SITE_URL`  | URL opened in the browser, with a trailing slash             | `http://localhost:9011/`                      |
| `API_URL`   | Dolibarr API, reached through the `/api` proxy of the server | `https://dolibarr.example.com/api/index.php/` |
| `LOCALE`    | Number and date format                                       | `en-US`                                       |
| `CURRENCY`  | Currency symbol                                              | `$`                                           |

## Build for dev

```bash
npm run dev
```

Open `SITE_URL` in your browser, e.g. http://localhost:9011/

## Build for prod

```bash
npm run build
npm run preview
```

The app is served on http://localhost:4173/. `SITE_URL` is set at build time: use this address to
test locally, or your public URL behind a reverse proxy (Apache, nginx...) that forwards to it.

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
