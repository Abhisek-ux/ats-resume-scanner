function normalizeText(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractKeywords(jobDescription) {
  if (!jobDescription) return [];
  const stopWords = new Set([
    'and', 'or', 'the', 'for', 'with', 'a', 'an', 'to', 'of', 'in', 'on', 'is', 'are', 'be', 'as',
    'at', 'by', 'from', 'your', 'our', 'you', 'we', 'this', 'that', 'these', 'those', 'will', 'can',
    'must', 'have', 'has', 'should', 'team', 'work', 'role', 'skills', 'experience', 'responsibilities'
  ]);

  return jobDescription
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !stopWords.has(word))
    .filter((word, index, arr) => arr.indexOf(word) === index)
    .slice(0, 18);
}

function calculateAtsScore(resumeText, jobDescription) {
  const normalizedResume = normalizeText(resumeText || '');
  const keywords = extractKeywords(jobDescription);
  const matchedKeywords = keywords.filter((keyword) => normalizedResume.includes(keyword));
  const missingKeywords = keywords.filter((keyword) => !normalizedResume.includes(keyword));

  const formatBonus = [
    /experience/i.test(resumeText || ''),
    /education/i.test(resumeText || ''),
    /skills/i.test(resumeText || ''),
    /summary/i.test(resumeText || ''),
    /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(resumeText || ''),
    /\b\d{10}\b/.test(resumeText || '')
  ].filter(Boolean).length;

  const keywordScore = keywords.length ? Math.round((matchedKeywords.length / keywords.length) * 70) : 0;
  const formatScore = Math.min(30, formatBonus * 5);
  const score = Math.min(100, keywordScore + formatScore);

  const summary = score >= 80
    ? 'Strong match with clear ATS-friendly structure and relevant keywords.'
    : score >= 60
      ? 'Good alignment with room for a few more targeted keywords.'
      : 'Needs stronger keyword matching and clearer section structure.';

  const issues = [];
  if (matchedKeywords.length < Math.max(3, Math.ceil(keywords.length / 2))) {
    issues.push('Add more role-specific keywords from the job description.');
  }
  if (formatBonus < 4) {
    issues.push('Include clearer sections like Summary, Skills, and Experience.');
  }
  if (!/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(resumeText || '')) {
    issues.push('Add a professional email address to improve contact clarity.');
  }

  return { score, matchedKeywords, missingKeywords, summary, issues };
}

module.exports = { calculateAtsScore };
