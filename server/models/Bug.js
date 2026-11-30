import mongoose from 'mongoose';

export const BUG_SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];
export const BUG_STATUSES = ['Open', 'In Progress', 'Fixed', 'Resolved', 'Verified', 'Closed'];

const bugSchema = new mongoose.Schema(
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
      required: [true, 'Project is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Bug title is required'],
      trim: true,
      minlength: 3,
      maxlength: 160,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: '',
    },
    errorMessage: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: '',
    },
    stackTrace: {
      type: String,
      maxlength: 15000,
      default: '',
    },
    codeSnippet: {
      type: String,
      maxlength: 20000,
      default: '',
    },
    language: {
      type: String,
      trim: true,
      maxlength: 40,
      default: 'JavaScript',
    },
    severity: {
      type: String,
      enum: BUG_SEVERITIES,
      default: 'Medium',
      index: true,
    },
    status: {
      type: String,
      enum: BUG_STATUSES,
      default: 'Open',
      index: true,
    },
    aiAnalysis: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AIAnalysis',
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    bugCode: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: 'Backend Errors',
    },
    priority: {
      type: String,
      enum: ['P0', 'P1', 'P2', 'P3'],
      default: 'P2',
    },
    assignedTo: {
      type: String,
      trim: true,
      default: '',
    },
    reportedBy: {
      type: String,
      trim: true,
      default: '',
    },
    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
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

bugSchema.index({ owner: 1, status: 1, severity: 1 });
bugSchema.index({ project: 1, createdAt: -1 });
bugSchema.index(
  { title: 'text', description: 'text', errorMessage: 'text' },
  { language_override: 'textLanguage' }
);

const Bug = mongoose.model('Bug', bugSchema);
export default Bug;
