import mongoose from 'mongoose';

const findingSchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    severity: { type: String, enum: ['Critical', 'High', 'Medium', 'Low', 'Info'], required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    suggestion: { type: String, required: true },
    lineHint: { type: String, default: '' },
  },
  { _id: false }
);

const codeSubmissionSchema = new mongoose.Schema(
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
    mode: {
      type: String,
      enum: ['fix', 'review'],
      required: true,
      index: true,
    },
    language: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    originalCode: {
      type: String,
      required: true,
      maxlength: 30000,
    },
    errorContext: {
      type: String,
      default: '',
      maxlength: 4000,
    },
    correctedCode: {
      type: String,
      default: '',
      maxlength: 35000,
    },
    explanation: {
      type: String,
      default: '',
    },
    qualityScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    findings: {
      type: [findingSchema],
      default: [],
    },
    approvedByUser: {
      type: Boolean,
      default: false,
    },
    readabilityScore: { type: Number, min: 0, max: 100, default: null },
    performanceScore: { type: Number, min: 0, max: 100, default: null },
    securityScore: { type: Number, min: 0, max: 100, default: null },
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

codeSubmissionSchema.index({ owner: 1, mode: 1, createdAt: -1 });

const CodeSubmission = mongoose.model('CodeSubmission', codeSubmissionSchema);
export default CodeSubmission;
