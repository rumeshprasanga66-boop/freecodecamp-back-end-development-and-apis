const { createApp } = require('./app');

const port = process.env.PORT || 3000;
createApp().listen(port, () => {
  console.log(`Request Header Parser Microservice listening on port ${port}`);
});
