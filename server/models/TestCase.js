import mongoose from 'mongoose';

const singleTestCaseSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['positive', 'negative', 'boundary', 'edge'],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    input: { type: String, required: true },
    expectedOutput: { type: String, required: true },
    testCode: { type: String, required: true },
  },
  { _id: false }
);

const testCaseSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    bug: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bug',
      default: null,
    },
    language: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    framework: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    sourceCode: {
      type: String,
      required: true,
      maxlength: 30000,
    },
    unitTestSuiteCode: {
      type: String,
      default: '',
    },
    cases: {
      type: [singleTestCaseSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

testCaseSchema.index({ owner: 1, createdAt: -1 });

const TestCase = mongoose.model('TestCase', testCaseSchema);
export default TestCase;
