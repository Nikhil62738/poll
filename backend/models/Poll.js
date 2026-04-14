const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true
  },
  votes: {
    type: Number,
    default: 0
  }
});

const pollSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Question is required'],
    trim: true,
    maxlength: 300
  },
  options: {
    type: [optionSchema],
    validate: {
      validator: function(v) {
        return v.length >= 2 && v.length <= 5;
      },
      message: 'Poll must have between 2 and 5 options'
    }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  voters: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  expiresAt: {
    type: Date,
    required: [true, 'Expiry date is required']
  },
  category: {
    type: String,
    default: 'General'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

pollSchema.virtual('totalVotes').get(function() {
  return this.options.reduce((sum, opt) => sum + opt.votes, 0);
});

pollSchema.virtual('isExpired').get(function() {
  return new Date() > this.expiresAt;
});

pollSchema.set('toJSON', { virtuals: true });
pollSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Poll', pollSchema);
