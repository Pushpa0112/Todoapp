import mongoose, { Schema } from 'mongoose';

const TodoSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      enum: {
        values: ['Education', 'Sports', 'Work', 'Personal', 'Other'],
        message: '{VALUE} is not a valid category',
      },
      required: [true, 'Category is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID reference is required'],
    },
    dueDate: {
      type: Date,
      required: false,
      default: null,
    },
    dueTime: {
      type: String,
      required: false,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

TodoSchema.virtual('isOverdue').get(function () {
  if (!this.dueDate || this.status === 'completed') return false;
  const dateStr = this.dueDate instanceof Date 
    ? this.dueDate.toISOString().slice(0, 10) 
    : String(this.dueDate).slice(0, 10);
  const timeStr = this.dueTime || '23:59';
  const due = new Date(dateStr + 'T' + timeStr);
  return due < new Date();
});

const Todo = mongoose.models.Todo || mongoose.model('Todo', TodoSchema);

export default Todo;
