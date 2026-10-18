const students = [
  { id: 101, name: 'Ali', completedCourses: ['CS301'], registrations: [] },
  { id: 102, name: 'Sara', completedCourses: [], registrations: [] }
];

const courseCatalog = [
  { code: 'CS401', title: 'Advanced Web Development', prerequisite: 'CS301', capacity: 2, registeredCount: 0 },
  { code: 'CS402', title: 'Data Structures', prerequisite: 'CS201', capacity: 0, registeredCount: 0 }
];

const instructors = [
  { courseCode: 'CS401', name: 'Dr. Noor' },
  { courseCode: 'CS402', name: 'Dr. Omar' }
];

function findStudent(studentId) {
  return students.find((student) => student.id === studentId);
}

function findCourse(courseCode) {
  return courseCatalog.find((course) => course.code === courseCode);
}

function findInstructor(courseCode) {
  return instructors.find((instructor) => instructor.courseCode === courseCode);
}

function getStudent(studentId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const student = findStudent(studentId);
      if (!student) {
        reject(new Error(`Student ${studentId} does not exist`));
        return;
      }
      resolve(student);
    }, 10);
  });
}

function getCourse(courseCode) {
  return Promise.all([
    new Promise((resolve, reject) => {
      setTimeout(() => {
        const course = findCourse(courseCode);
        if (!course) {
          reject(new Error(`Course ${courseCode} does not exist`));
          return;
        }
        resolve(course);
      }, 10);
    }),
    new Promise((resolve, reject) => {
      setTimeout(() => {
        const instructor = findInstructor(courseCode);
        if (!instructor) {
          reject(new Error(`Instructor for ${courseCode} was not found`));
          return;
        }
        resolve(instructor);
      }, 5);
    })
  ]).then(([course, instructor]) => ({ ...course, instructor }));
}

function checkPrerequisites(registration) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const { student, course } = registration;
      if (!student.completedCourses.includes(course.prerequisite)) {
        reject(new Error(`Prerequisite ${course.prerequisite} is not completed`));
        return;
      }
      resolve(registration);
    }, 10);
  });
}

function checkSeats(registration) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (registration.course.registeredCount >= registration.course.capacity) {
        reject(new Error(`Course ${registration.course.code} is full`));
        return;
      }
      resolve(registration);
    }, 10);
  });
}

function registerStudent(registration) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const { student, course } = registration;
      if (student.registrations.includes(course.code)) {
        reject(new Error(`Student ${student.id} is already registered for ${course.code}`));
        return;
      }

      student.registrations.push(course.code);
      course.registeredCount += 1;
      resolve({
        studentId: student.id,
        studentName: student.name,
        course: course.code,
        status: 'REGISTERED'
      });
    }, 10);
  });
}

function sendEmail(confirmation) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (confirmation.studentId === 101) {
        reject(new Error('Email address is unavailable'));
        return;
      }
      resolve(`${confirmation.studentName} received an email`);
    }, 10);
  });
}

function sendSMS(confirmation) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve(`${confirmation.studentName} received an SMS`);
    }, 5);
  });
}

function writeAuditLog(confirmation) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`Registration for ${confirmation.studentId} was recorded`);
    }, 8);
  });
}

function getCourseFromServer(server) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (server.error) {
        reject(new Error(server.error));
        return;
      }
      resolve(server.course);
    }, server.delay);
  });
}

function getCourseFromFirstSuccessfulServer(servers) {
  return Promise.any(servers.map((server) => getCourseFromServer(server)));
}

function getCourseFromFirstSettledServer(servers) {
  return Promise.race(servers.map((server) => getCourseFromServer(server)));
}

function registrationChain(studentId, courseCode) {
  let confirmation;

  return getStudent(studentId)
    .then((student) => getCourse(courseCode).then((course) => ({ student, course })))
    .then((registration) => checkPrerequisites(registration))
    .then((registration) => checkSeats(registration))
    .then((registration) => registerStudent(registration))
    .then((result) => {
      confirmation = result;
      return Promise.allSettled([
        sendEmail(result),
        sendSMS(result),
        writeAuditLog(result)
      ]).then((outcomes) => ({
        confirmation,
        services: outcomes.map((outcome, index) => ({
          service: ['Email', 'SMS', 'Audit'][index],
          status: outcome.status
        }))
      }));
    })
    .catch((error) => ({ error: error.message }))
    .finally(() => {
      console.log(`Registration chain finished for student ${studentId}.`);
    });
}

function assertCondition(condition, message) {
  if (!condition) throw new Error(message);
}

function runPromiseExamples() {
  const fastFailureAndSlowSuccess = [
    { error: 'Fast server failed', delay: 5 },
    { course: { code: 'CS401', title: 'Course from backup' }, delay: 15 }
  ];

  return registrationChain(101, 'CS401')
    .then((successfulRun) => {
      assertCondition(successfulRun.confirmation.status === 'REGISTERED', 'Registration should succeed');
      assertCondition(successfulRun.services[0].status === 'rejected', 'Email failure should be reported');
      assertCondition(successfulRun.services[1].status === 'fulfilled', 'SMS outcome should still be reported');
      assertCondition(successfulRun.services[2].status === 'fulfilled', 'Audit outcome should still be reported');
      return registrationChain(102, 'CS401');
    })
    .then((failedRun) => {
      assertCondition(/Prerequisite/.test(failedRun.error), 'Prerequisite failure should stop the chain');
      return Promise.allSettled([
        getCourseFromFirstSettledServer(fastFailureAndSlowSuccess),
        getCourseFromFirstSuccessfulServer(fastFailureAndSlowSuccess)
      ]);
    })
    .then(([raceResult, anyResult]) => {
      assertCondition(raceResult.status === 'rejected', 'race() returns the first settled rejection here');
      assertCondition(anyResult.status === 'fulfilled', 'any() returns the first successful response');
      assertCondition(
        anyResult.value.title === 'Course from backup',
        'The successful backup server should provide the course'
      );
      console.log('Task 7 Promise examples passed.');
    });
}

runPromiseExamples().catch((error) => {
  console.error(`${error.name}: ${error.message}`);
  process.exitCode = 1;
});
