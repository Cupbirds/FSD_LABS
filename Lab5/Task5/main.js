import assert from 'node:assert/strict';
import Student from './Student.js';
import {
  calculateAverage,
  calculateGPA,
  calculateGrade as gradeForMarks
} from './gradeUtils.js';
import { processTranscript, transcriptToJSON } from './transcriptService.js';

const rawData = `
[
  {
    "id": 101,
    "name": "Ali",
    "courses": [
      { "code": "CS301", "marks": 81 },
      { "code": "CS302", "marks": 74 }
    ]
  }
]`;

let report;
try {
  report = processTranscript(rawData);
  const sampleStudent = new Student(202, 'Sara', [{ code: 'CS303', marks: 90 }]);

  assert.equal(gradeForMarks(85), 'A');
  assert.equal(gradeForMarks(49), 'F');
  assert.equal(calculateAverage([81, 74]), 77.5);
  assert.equal(calculateGPA([81, 74]), 3.35);
  assert.equal(report[0].average, 77.5);
  assert.equal(report[0].gpa, 3.35);
  assert.equal(sampleStudent.name, 'Sara');

  assert.throws(() => processTranscript('{bad json'), SyntaxError);
  assert.throws(() => processTranscript('[{"name":"No ID","courses":[{"code":"CS1","marks":70}]}]'), TypeError);
  assert.throws(() => processTranscript(
    '[{"id":1,"name":"A","courses":[{"code":"CS1","marks":70}]},{"id":1,"name":"B","courses":[{"code":"CS2","marks":70}]}]'
  ), /Duplicate student ID/);
  assert.throws(() => processTranscript(
    '[{"id":1,"name":"A","courses":[{"code":"CS1","marks":101}]}]'
  ), RangeError);
  assert.throws(() => processTranscript(
    '[{"id":1,"name":"A","courses":[{"marks":70}]}]'
  ), TypeError);
  assert.throws(() => calculateAverage([]), RangeError);
} catch (error) {
  console.error(`${error.name}: ${error.message}`);
  throw error;
} finally {
  console.log('Transcript processing attempt finished.');
}

console.log(transcriptToJSON(report));
