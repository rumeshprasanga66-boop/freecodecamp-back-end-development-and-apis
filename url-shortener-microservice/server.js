const { createStore } = require('./store');
const { createApp } = require('./app');

(async () => {
  const store = await createStore();
  const port = process.env.PORT || 3000;
  const server = createApp(store).listen(port, () => {
    console.log(`URL Shortener Microservice (${store.backend}) listening on port ${port}`);
  });

  const shutdown = async () => {
    server.close();
    await store.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
})().catch(err => {
  console.error(err);
  process.exit(1);
});
