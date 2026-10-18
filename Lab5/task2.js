import assert from 'node:assert/strict';

const GRADE_POINTS = {
  A: 4,
  'A-': 3.7,
  'B+': 3.3,
  B: 3,
  'B-': 2.7,
  'C+': 2.3,
  C: 2,
  F: 0
};

function isValidMarks(marks) {
  return typeof marks === 'number' && Number.isFinite(marks) && marks >= 0 && marks <= 100;
}

function gradeFor(marks) {
  if (marks >= 85) return 'A';
  if (marks >= 80) return 'A-';
  if (marks >= 75) return 'B+';
  if (marks >= 70) return 'B';
  if (marks >= 65) return 'B-';
  if (marks >= 60) return 'C+';
  if (marks >= 50) return 'C';
  return 'F';
}

function processResults(results) {
  if (!Array.isArray(results)) throw new TypeError('Results must be an array');

  const processed = results.map((student) => {
    if (student === null || typeof student !== 'object' || Array.isArray(student)) {
      return { student: null, grade: 'N/A', status: 'INVALID', gradePoints: null };
    }
    if (!isValidMarks(student.marks)) {
      return { ...student, grade: 'N/A', status: 'INVALID', gradePoints: null };
    }

    const grade = gradeFor(student.marks);
    return {
      ...student,
      grade,
      status: grade === 'F' ? 'FAIL' : 'PASS',
      gradePoints: GRADE_POINTS[grade]
    };
  });

  const ranked = [...processed]
    .filter((student) => student.status !== 'INVALID')
    .sort((first, second) => (
      second.marks - first.marks
      || String(first.name ?? '').localeCompare(String(second.name ?? ''))
    ));

  const departmentStats = processed.reduce((stats, student) => {
    if (student.status === 'INVALID') return stats;
    const department = student.department;
    if (typeof department !== 'string' || department.trim() === '') return stats;
    if (!stats[department]) {
      stats[department] = { students: 0, total: 0, average: 0, highest: -Infinity, passed: 0 };
    }

    const current = stats[department];
    current.students += 1;
    current.total += student.marks;
    current.highest = Math.max(current.highest, student.marks);
    if (student.status === 'PASS') current.passed += 1;
    current.average = Number((current.total / current.students).toFixed(2));
    return stats;
  }, {});

  Object.values(departmentStats).forEach((stats) => {
    delete stats.total;
  });

  const validMarks = processed.filter((student) => student.status !== 'INVALID');
  const overallAverage = validMarks.reduce((total, student) => total + student.marks, 0)
    / (validMarks.length || 1);

  return {
    processed,
    ranked,
    departmentStats,
    queries: {
      firstAbove85: processed.find((student) => student.status !== 'INVALID' && student.marks > 85) ?? null,
      firstFailedIndex: processed.findIndex((student) => student.status === 'FAIL'),
      anyFailed: processed.some((student) => student.status === 'FAIL'),
      allMarksValid: processed.every((student) => student.status !== 'INVALID'),
      aboveAverage: processed.filter((student) => (
        student.status !== 'INVALID' && student.marks > overallAverage
      )),
      topThreeNames: ranked.slice(0, 3).map((student) => student.name),
      overallAverage: Number(overallAverage.toFixed(2))
    }
  };
}

const results = [
  { id: 1, name: 'Ali', department: 'CS', course: 'FSWD', marks: 82 },
  { id: 2, name: 'Sara', department: 'CS', course: 'FSWD', marks: 91 },
  { id: 3, name: 'Usman', department: 'SE', course: 'FSWD', marks: 47 },
  { id: 4, name: 'Hina', department: 'AI', course: 'FSWD', marks: 73 },
  { id: 5, name: 'Ahmed', department: 'SE', course: 'FSWD', marks: 64 },
  { id: 6, name: 'Zoya', department: 'AI', course: 'FSWD', marks: 91 }
];

const analytics = processResults(results);
assert.equal(analytics.processed[0].grade, 'A-');
assert.equal(analytics.processed[2].status, 'FAIL');
assert.deepEqual(analytics.queries.topThreeNames, ['Sara', 'Zoya', 'Ali']);
assert.equal(analytics.queries.firstFailedIndex, 2);
assert.equal(analytics.departmentStats.CS.students, 2);
assert.equal(results[0].grade, undefined);
assert.deepEqual(processResults([{ name: 'Zero', department: 'DS', marks: 0 }]).departmentStats.DS, {
  students: 1, average: 0, highest: 0, passed: 0
});
assert.equal(processResults([{ name: 'Bad', department: 'DS', marks: 101 }]).queries.allMarksValid, false);
assert.equal(processResults([
  { marks: 90 },
  { marks: 90 }
]).ranked.length, 2);
assert.equal(gradeFor(100), 'A');
assert.equal(gradeFor(49), 'F');

console.log(analytics);
