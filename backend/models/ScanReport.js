const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  fileName: String,
  score: Number,
  matchedKeywords: [String],
  missingKeywords: [String],
  summary: String,
  issues: [String]
}, { _id: false });

const scanReportSchema = new mongoose.Schema({
  jobDescription: { type: String, required: true },
  results: [resultSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ScanReport', scanReportSchema);
