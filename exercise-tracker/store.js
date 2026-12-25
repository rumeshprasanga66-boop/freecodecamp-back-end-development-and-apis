require('dotenv').config();
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const { UserSchema } = require('./models/user');

/**
 * MongoDB/Mongoose when MONGO_URI is configured; otherwise an in-memory
 * store with the same async API for zero-config local development and tests.
 */
async function createStore() {
  if (process.env.MONGO_URI) {
    await mongoose.connect(process.env.MONGO_URI);
    const User = mongoose.model('ExerciseUser', UserSchema);

    return {
      backend: 'mongodb',
      async listUsers() {
        const docs = await User.find().select('username').lean();
        return docs.map(doc => ({ _id: String(doc._id), username: doc.username }));
      },
      async createUser(username) {
        const doc = await User.create({ username, exercises: [] });
        return { _id: String(doc._id), username: doc.username };
      },
      async findUser(id) {
        if (!mongoose.isValidObjectId(id)) return null;
        const doc = await User.findById(id).lean();
        return doc ? toUser(doc) : null;
      },
      async addExercise(id, exercise) {
        if (!mongoose.isValidObjectId(id)) return null;
        const doc = await User.findByIdAndUpdate(
          id,
          { $push: { exercises: exercise } },
          { new: true }
        ).lean();
        return doc ? toUser(doc) : null;
      },
      async close() {
        await mongoose.disconnect();
      },
    };
  }

  const users = new Map();

  return {
    backend: 'memory',
    async listUsers() {
      return [...users.values()].map(({ _id, username }) => ({ _id, username }));
    },
    async createUser(username) {
      const user = { _id: crypto.randomUUID(), username, exercises: [] };
      users.set(user._id, user);
      return { _id: user._id, username: user.username };
    },
    async findUser(id) {
      const user = users.get(id);
      return user ? { ...user, exercises: [...user.exercises] } : null;
    },
    async addExercise(id, exercise) {
      const user = users.get(id);
      if (!user) return null;
      user.exercises.push(exercise);
      return { ...user, exercises: [...user.exercises] };
    },
    async close() {},
  };
}

function toUser(doc) {
  return {
    _id: String(doc._id),
    username: doc.username,
    exercises: (doc.exercises || []).map(e => ({
      description: e.description,
      duration: e.duration,
      date: new Date(e.date),
    })),
  };
}

module.exports = { createStore };
