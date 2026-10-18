const students = [
  { id: 101, name: 'Ali', completedCourses: ['CS301'], registrations: [] },
  { id: 102, name: 'Sara', completedCourses: [], registrations: [] },
  { id: 103, name: 'Usman', completedCourses: ['CS301'], registrations: ['CS401'] },
  { id: 104, name: 'Hina', completedCourses: ['CS301'], registrations: [] }
];

const courses = [
  { code: 'CS401', prerequisite: 'CS301', capacity: 3, registeredCount: 0 },
  { code: 'CS402', prerequisite: 'CS301', capacity: 0, registeredCount: 0 }
];

function loadStudent(studentId, callback) {
  setTimeout(() => {
    const student = students.find((record) => record.id === studentId);
    if (!student) {
      callback(new Error(`Student ${studentId} does not exist`));
      return;
    }
    callback(null, student);
  }, 10);
}

function checkPrerequisites(student, courseCode, callback) {
  setTimeout(() => {
    const course = courses.find((record) => record.code === courseCode);
    if (!course) {
      callback(new Error(`Course ${courseCode} does not exist`));
      return;
    }
    if (!student.completedCourses.includes(course.prerequisite)) {
      callback(new Error(`Prerequisite ${course.prerequisite} is not completed`));
      return;
    }
    callback(null, { student, course });
  }, 10);
}

function checkAvailableSeats(registration, callback) {
  setTimeout(() => {
    const { course } = registration;
    if (course.registeredCount >= course.capacity) {
      callback(new Error(`Course ${course.code} is full`));
      return;
    }
    callback(null, registration);
  }, 10);
}

function registerCourse(registration, callback) {
  setTimeout(() => {
    const { student, course } = registration;
    if (student.registrations.includes(course.code)) {
      callback(new Error(`Student ${student.id} is already registered for ${course.code}`));
      return;
    }

    student.registrations.push(course.code);
    course.registeredCount += 1;
    callback(null, {
      studentId: student.id,
      course: course.code,
      status: 'REGISTERED'
    });
  }, 10);
}

function registerStudentWithCallbacks(studentId, courseCode, callback) {
  loadStudent(studentId, (loadError, student) => {
    if (loadError) {
      callback(loadError);
      return;
    }

    checkPrerequisites(student, courseCode, (prerequisiteError, registration) => {
      if (prerequisiteError) {
        callback(prerequisiteError);
        return;
      }

      checkAvailableSeats(registration, (seatError, availableRegistration) => {
        if (seatError) {
          callback(seatError);
          return;
        }

        registerCourse(availableRegistration, callback);
      });
    });
  });
}

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${expected}, received ${actual}`);
  }
}

function runCallbackExamples() {
  const cases = [
    {
      studentId: 101,
      courseCode: 'CS401',
      expectedStatus: 'REGISTERED',
      expectedError: null
    },
    {
      studentId: 999,
      courseCode: 'CS401',
      expectedStatus: null,
      expectedError: /does not exist/
    },
    {
      studentId: 102,
      courseCode: 'CS401',
      expectedStatus: null,
      expectedError: /Prerequisite/
    },
    {
      studentId: 104,
      courseCode: 'CS402',
      expectedStatus: null,
      expectedError: /full/
    },
    {
      studentId: 103,
      courseCode: 'CS401',
      expectedStatus: null,
      expectedError: /already registered/
    }
  ];

  function runCase(index) {
    if (index >= cases.length) {
      console.log('Task 6 callback examples passed.');
      return;
    }

    const testCase = cases[index];
    let callbackCount = 0;
    registerStudentWithCallbacks(testCase.studentId, testCase.courseCode, (error, value) => {
      callbackCount += 1;
      assertEqual(callbackCount, 1, 'Final callback must run exactly once');

      if (testCase.expectedError) {
        if (!(error instanceof Error) || !testCase.expectedError.test(error.message)) {
          throw new Error(`Unexpected error for student ${testCase.studentId}: ${error}`);
        }
        assertEqual(value, undefined, 'Failure must not return a success value');
      } else {
        assertEqual(error, null, 'Successful registration should not return an error');
        assertEqual(value.status, testCase.expectedStatus, 'Registration status');
      }

      runCase(index + 1);
    });
  }

  runCase(0);
}

runCallbackExamples();
