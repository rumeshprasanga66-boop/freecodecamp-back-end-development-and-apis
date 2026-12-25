const mongoose = require('mongoose');

const ExerciseSchema = new mongoose.Schema({
  description: { type: String, required: true },
  duration: { type: Number, required: true },
  date: { type: Date, default: Date.now },
});

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  exercises: [ExerciseSchema],
});

module.exports = { UserSchema, ExerciseSchema };
