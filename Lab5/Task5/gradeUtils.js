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

function validateMarks(marks) {
  if (typeof marks !== 'number' || !Number.isFinite(marks)) {
    throw new TypeError('Marks must be a finite number');
  }
  if (marks < 0 || marks > 100) {
    throw new RangeError('Marks must be between 0 and 100');
  }
}

export function calculateGrade(marks) {
  validateMarks(marks);
  if (marks >= 85) return 'A';
  if (marks >= 80) return 'A-';
  if (marks >= 75) return 'B+';
  if (marks >= 70) return 'B';
  if (marks >= 65) return 'B-';
  if (marks >= 60) return 'C+';
  if (marks >= 50) return 'C';
  return 'F';
}

function getMarks(values) {
  if (!Array.isArray(values)) throw new TypeError('Courses must be an array');
  if (values.length === 0) throw new RangeError('At least one course is required');

  return values.map((value) => {
    const marks = value !== null && typeof value === 'object' ? value.marks : value;
    validateMarks(marks);
    return marks;
  });
}

export function calculateAverage(values) {
  const marks = getMarks(values);
  return Number((marks.reduce((total, value) => total + value, 0) / marks.length).toFixed(2));
}

export function calculateGPA(values) {
  const marks = getMarks(values);
  const points = marks.map((value) => GRADE_POINTS[calculateGrade(value)]);
  return Number((points.reduce((total, value) => total + value, 0) / points.length).toFixed(2));
}
