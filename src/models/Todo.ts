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
  },
  {
    timestamps: true,
  }
);

const Todo = mongoose.models.Todo || mongoose.model('Todo', TodoSchema);

export default Todo;
