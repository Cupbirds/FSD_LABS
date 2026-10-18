import assert from 'node:assert/strict';

const SUPPORTED_PROGRAMS = new Set(['BSCS', 'BSSE', 'BSAI']);

function parseRequiredNumber(value, field, issues) {
  if (value === null || value === undefined || String(value).trim() === '') {
    issues.push(`${field} is required`);
    return null;
  }

  const converted = Number(String(value).trim());
  if (!Number.isFinite(converted)) {
    issues.push(`${field} must be a valid number`);
    return null;
  }

  return converted;
}

function processApplicant(applicant) {
  if (applicant === null || typeof applicant !== 'object' || Array.isArray(applicant)) {
    return {
      applicant: null,
      merit: null,
      status: 'INVALID DATA',
      issues: ['Applicant must be an object']
    };
  }

  const issues = [];
  const { id, name, program } = applicant;

  if (typeof id !== 'string' || id.trim() === '') issues.push('id is required');
  if (typeof name !== 'string' || name.trim() === '') issues.push('name is required');

  const age = parseRequiredNumber(applicant.age, 'age', issues);
  const matricMarks = parseRequiredNumber(applicant.matricMarks, 'matricMarks', issues);
  const intermediateMarks = parseRequiredNumber(applicant.intermediateMarks, 'intermediateMarks', issues);
  const entryTest = parseRequiredNumber(applicant.entryTest, 'entryTest', issues);

  if (age !== null && (age < 17 || age > 30)) issues.push('age must be between 17 and 30');

  for (const [field, marks] of [
    ['matricMarks', matricMarks],
    ['intermediateMarks', intermediateMarks],
    ['entryTest', entryTest]
  ]) {
    if (marks !== null && (marks < 0 || marks > 100)) {
      issues.push(`${field} must be between 0 and 100`);
    }
  }

  if (typeof program !== 'string' || !SUPPORTED_PROGRAMS.has(program)) {
    issues.push('program is not supported');
  }

  let feePaid = null;
  if (applicant.feePaid === true || applicant.feePaid === 'true') {
    feePaid = true;
  } else if (applicant.feePaid === false || applicant.feePaid === 'false') {
    feePaid = false;
  } else {
    issues.push('feePaid must be true or false');
  }

  const normalized = {
    id: typeof id === 'string' ? id.trim() : id,
    name: typeof name === 'string' ? name.trim() : name,
    age,
    matricMarks,
    intermediateMarks,
    entryTest,
    program,
    feePaid
  };

  if (issues.length > 0) {
    return { applicant: normalized, merit: null, status: 'INVALID DATA', issues };
  }

  const merit = matricMarks * 0.2 + intermediateMarks * 0.3 + entryTest * 0.5;
  const eligible = merit >= 70 && entryTest >= 60 && intermediateMarks >= 60;
  const status = !eligible ? 'REJECTED' : merit >= 80 ? 'SELECTED' : 'WAITING';

  return { applicant: normalized, merit: Number(merit.toFixed(2)), status, issues };
}

function processApplicants(applicants) {
  if (!Array.isArray(applicants)) {
    throw new TypeError('Applicants must be provided as an array');
  }
  return applicants.map(processApplicant);
}

const applicants = [
  {
    id: 'A101', name: 'Sara Khan', age: '19', matricMarks: '91',
    intermediateMarks: '87', entryTest: '78', program: 'BSCS', feePaid: 'true'
  },
  {
    id: 'A102', name: 'Ahmed Ali', age: 'twenty', matricMarks: '88',
    intermediateMarks: '', entryTest: '72', program: 'BSSE', feePaid: 'false'
  },
  {
    id: 'A103', name: 'Hassan', age: '18', matricMarks: '76',
    intermediateMarks: '83', entryTest: '91', program: 'BSAI', feePaid: 'true'
  }
];

const results = processApplicants(applicants);
assert.equal(results[0].status, 'SELECTED');
assert.equal(results[1].status, 'INVALID DATA');
assert.equal(results[2].status, 'SELECTED');
assert.equal(processApplicant({
  id: 'A104', name: 'Boundary', age: '17', matricMarks: '50',
  intermediateMarks: '60', entryTest: '100', program: 'BSCS', feePaid: 'true'
}).status, 'WAITING');
assert.equal(processApplicant({
  id: 'A105', name: 'Invalid marks', age: '31', matricMarks: '101',
  intermediateMarks: '60', entryTest: '59', program: 'MED', feePaid: 'true'
}).status, 'INVALID DATA');

console.log(results);
