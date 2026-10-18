import Student from './Student.js';
import { calculateAverage, calculateGPA } from './gradeUtils.js';

export function processTranscript(rawData) {
  if (typeof rawData !== 'string') {
    throw new TypeError('Transcript data must be a JSON string');
  }

  let records;
  try {
    records = JSON.parse(rawData);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new SyntaxError(`Malformed transcript JSON: ${error.message}`);
    }
    throw error;
  }

  if (!Array.isArray(records)) {
    throw new TypeError('Transcript JSON must contain an array of students');
  }

  const seenIds = new Set();
  const report = records.map((record, index) => {
    if (record === null || typeof record !== 'object' || Array.isArray(record)) {
      throw new TypeError(`Student at index ${index} must be an object`);
    }
    if ((typeof record.id !== 'string' && typeof record.id !== 'number')
      || (typeof record.id === 'string' && record.id.trim() === '')
      || (typeof record.id === 'number' && !Number.isFinite(record.id))) {
      throw new TypeError(`Student at index ${index} is missing an ID`);
    }
    if (seenIds.has(record.id)) {
      throw new Error(`Duplicate student ID: ${record.id}`);
    }
    seenIds.add(record.id);

    if (typeof record.name !== 'string' || record.name.trim() === '') {
      throw new TypeError(`Student ${record.id} must have a name`);
    }
    if (!Array.isArray(record.courses) || record.courses.length === 0) {
      throw new TypeError(`Student ${record.id} must have at least one course`);
    }

    const courses = record.courses.map((course, courseIndex) => {
      if (course === null || typeof course !== 'object' || Array.isArray(course)) {
        throw new TypeError(`Course ${courseIndex} for student ${record.id} must be an object`);
      }
      if (typeof course.code !== 'string' || course.code.trim() === '') {
        throw new TypeError(`Course ${courseIndex} for student ${record.id} is missing a course code`);
      }
      if (typeof course.marks !== 'number' || !Number.isFinite(course.marks)) {
        throw new TypeError(`Marks for ${course.code} must be a finite number`);
      }
      if (course.marks < 0 || course.marks > 100) {
        throw new RangeError(`Marks for ${course.code} must be between 0 and 100`);
      }
      return { code: course.code.trim(), marks: course.marks };
    });

    const student = new Student(record.id, record.name.trim(), courses);
    const marks = courses.map((course) => course.marks);
    return {
      id: student.id,
      name: student.name,
      courses: student.courses,
      average: calculateAverage(marks),
      gpa: calculateGPA(marks)
    };
  });

  return report;
}

export function transcriptToJSON(report) {
  if (!Array.isArray(report)) throw new TypeError('Report must be an array');
  return JSON.stringify(report, null, 2);
}
