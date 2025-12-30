const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot be more than 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot be more than 500 characters'],
      default: '',
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Add text index for search functionality
taskSchema.index({ title: 'text', description: 'text' });

// Virtual for formatted createdAt
taskSchema.virtual('createdAtFormatted').get(function () {
  return this.createdAt.toLocaleString();
});

// Virtual for formatted updatedAt
taskSchema.virtual('updatedAtFormatted').get(function () {
  return this.updatedAt.toLocaleString();
});

// Middleware to update updatedAt on save
taskSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
