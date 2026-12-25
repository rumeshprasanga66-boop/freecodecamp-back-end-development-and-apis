require('dotenv').config();
const mongoose = require('mongoose');
const { UrlSchema, CounterSchema } = require('./models/url');

/**
 * Uses MongoDB/Mongoose when MONGO_URI is set (the freeCodeCamp boilerplate
 * setup), and an equivalent in-memory store otherwise so the service runs
 * with zero external infrastructure for local development and tests.
 */
async function createStore() {
  if (process.env.MONGO_URI) {
    await mongoose.connect(process.env.MONGO_URI);
    const Url = mongoose.model('ShortUrl', UrlSchema);
    const Counter = mongoose.model('ShortUrlCounter', CounterSchema);

    return {
      backend: 'mongodb',
      async createShortUrl(original_url) {
        const counter = await Counter.findByIdAndUpdate(
          'short_url',
          { $inc: { seq: 1 } },
          { new: true, upsert: true }
        );
        const short_url = counter.seq;
        await Url.create({ original_url, short_url });
        return { original_url, short_url };
      },
      async findOriginalUrl(short_url) {
        const doc = await Url.findOne({ short_url }).lean();
        return doc ? doc.original_url : null;
      },
      async close() {
        await mongoose.disconnect();
      },
    };
  }

  const urls = new Map();
  let seq = 0;

  return {
    backend: 'memory',
    async createShortUrl(original_url) {
      const short_url = ++seq;
      urls.set(short_url, original_url);
      return { original_url, short_url };
    },
    async findOriginalUrl(short_url) {
      return urls.get(short_url) ?? null;
    },
    async close() {},
  };
}

module.exports = { createStore };
