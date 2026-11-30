import mongoose from 'mongoose';

export const ANALYSIS_TYPES = [
  'bug_analysis',
  'code_fix',
  'code_review',
  'test_generation',
  'screenshot_analysis',
];

const aiAnalysisSchema = new mongoose.Schema(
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
      index: true,
    },
    bug: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bug',
      default: null,
    },
    type: {
      type: String,
      enum: ANALYSIS_TYPES,
      required: true,
      index: true,
    },
    language: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'JavaScript',
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    inputPayload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    result: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: 80,
    },
    severity: {
      type: String,
      enum: ['Critical', 'High', 'Medium', 'Low', 'Info'],
      default: 'Medium',
    },
    errorCategory: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'General',
    },
    isSaved: {
      type: Boolean,
      default: false,
      index: true,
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

aiAnalysisSchema.index({ owner: 1, type: 1, createdAt: -1 });
aiAnalysisSchema.index({ owner: 1, language: 1, createdAt: -1 });

const AIAnalysis = mongoose.model('AIAnalysis', aiAnalysisSchema);
export default AIAnalysis;
