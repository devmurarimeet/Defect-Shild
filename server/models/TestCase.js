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
    testId: { type: String, default: '' },
    actualResult: { type: String, default: '' },
    status: { type: String, enum: ['Passed', 'Failed', 'Pending', 'Not Executed'], default: 'Not Executed' },
    defectDetected: { type: Boolean, default: false },
    ambiguityNote: { type: String, default: '' },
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
    executionStatus: {
      type: String,
      default: 'Generated Tests – Not Executed',
    },
    cases: {
      type: [singleTestCaseSchema],
      default: [],
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true,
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
