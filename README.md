# Exercise Tracker

A freeCodeCamp back-end project.

## Run locally

```sh
npm ci
npm start
```

The default port is 3000. Set `PORT` to change it.

## API

POST /api/users, GET /api/users, POST /api/users/:id/exercises and GET /api/users/:id/logs

## Storage

Data is saved in a local `data` directory. Set `DATA_DIR` to use another writable persistent directory. Run a single application instance per data directory.

## Attribution

Based on the [freeCodeCamp boilerplate](https://github.com/freeCodeCamp/boilerplate-project-exercisetracker). The implementation was prepared with OpenAI Codex assistance.
