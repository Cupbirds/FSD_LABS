const usersData = [
  { id: 101, name: 'Ali', department: 'CS' },
  { id: 102, name: 'Sara', department: 'CS' },
  { id: 103, name: 'Usman', department: 'SE' },
  { id: 104, name: 'Hina', department: 'AI' }
];

const coursesData = [
  { id: 'CS301', title: 'Web Development' },
  { id: 'CS401', title: 'Advanced Web Development' },
  { id: 'SE201', title: 'Software Design' }
];

const resultsData = [
  { studentId: 101, course: 'CS301', marks: 82 },
  { studentId: 101, course: 'CS401', marks: 76 },
  { studentId: 102, course: 'CS301', marks: 92 },
  { studentId: 103, course: 'SE201', marks: 48 },
  { studentId: 104, course: 'CS301', marks: 73 }
];

class HTTPError extends Error {
  constructor(status, url) {
    super(`HTTP ${status} while requesting ${url}`);
    this.name = 'HTTPError';
    this.status = status;
  }
}

class TimeoutError extends Error {
  constructor(url, milliseconds) {
    super(`Request to ${url} timed out after ${milliseconds} ms`);
    this.name = 'TimeoutError';
    this.milliseconds = milliseconds;
  }
}

function responseFor(status, body, url) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      if (body instanceof Error) throw body;
      return body;
    },
    url
  };
}

function fakeFetch(url, options = {}) {
  if (url === '/network-error') {
    return Promise.reject(new TypeError('Simulated network connection failure'));
  }
  if (url === '/slow') {
    return new Promise((resolve, reject) => {
      const signal = options.signal;
      let settled = false;
      const timer = setTimeout(() => {
        settled = true;
        signal?.removeEventListener('abort', handleAbort);
        resolve(responseFor(200, { message: 'Slow response completed' }, url));
      }, 100);

      function handleAbort() {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(signal.reason ?? new DOMException('The request was aborted', 'AbortError'));
      }

      if (signal?.aborted) {
        handleAbort();
      } else {
        signal?.addEventListener('abort', handleAbort, { once: true });
      }
    });
  }

  const responses = {
    '/users': responseFor(200, usersData, url),
    '/courses': responseFor(200, coursesData, url),
    '/results': responseFor(200, resultsData, url),
    '/not-found': responseFor(404, { message: 'Not found' }, url),
    '/server-error': responseFor(500, { message: 'Server error' }, url),
    '/invalid-json': responseFor(200, new SyntaxError('Simulated invalid JSON'), url)
  };

  return new Promise((resolve) => {
    setTimeout(() => resolve(responses[url] ?? responseFor(404, {}, url)), 5);
  });
}

async function getJSON(url, fetchImplementation) {
  if (typeof fetchImplementation !== 'function') {
    throw new TypeError('fetchImplementation must be a function');
  }
  const response = await fetchImplementation(url);
  if (!response || typeof response.ok !== 'boolean' || typeof response.json !== 'function') {
    throw new TypeError('Fetch implementation returned an invalid response object');
  }
  if (!response.ok) throw new HTTPError(response.status, url);
  return response.json();
}

async function fetchWithTimeout(url, milliseconds, fetchImplementation = fakeFetch) {
  if (typeof milliseconds !== 'number' || !Number.isFinite(milliseconds) || milliseconds <= 0) {
    throw new RangeError('Timeout must be a positive finite number');
  }
  if (typeof fetchImplementation !== 'function') {
    throw new TypeError('fetchImplementation must be a function');
  }

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort(new DOMException('The request timed out', 'AbortError'));
  }, milliseconds);

  try {
    return await getJSON(url, (requestUrl) => fetchImplementation(
      requestUrl,
      { signal: controller.signal }
    ));
  } catch (error) {
    if (timedOut) throw new TimeoutError(url, milliseconds);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function createDashboard(users, courses, results) {
  if (!Array.isArray(users) || !Array.isArray(courses) || !Array.isArray(results)) {
    throw new TypeError('Users, courses, and results responses must be arrays');
  }
  if (users.length === 0) throw new RangeError('At least one student is required');

  results.forEach((result) => {
    if (result === null || typeof result !== 'object'
      || typeof result.marks !== 'number' || !Number.isFinite(result.marks)) {
      throw new TypeError('Each result must have numeric marks and a student ID');
    }
    if (result.marks < 0 || result.marks > 100) {
      throw new RangeError('Result marks must be between 0 and 100');
    }
  });

  const studentAverages = users.map((student) => {
    const marks = results
      .filter((result) => result.studentId === student.id)
      .map((result) => result.marks);
    const average = marks.length
      ? marks.reduce((total, mark) => total + mark, 0) / marks.length
      : 0;
    return { studentId: student.id, name: student.name, department: student.department, average };
  });

  const departmentStatistics = studentAverages.reduce((statistics, student) => {
    if (typeof student.department !== 'string' || student.department.trim() === '') return statistics;
    const department = student.department;
    if (!statistics[department]) {
      statistics[department] = { students: 0, average: 0, highest: 0, failed: 0 };
    }

    const current = statistics[department];
    current.students += 1;
    current.average += student.average;
    current.highest = Math.max(current.highest, student.average);
    if (student.average < 50) current.failed += 1;
    return statistics;
  }, {});

  Object.values(departmentStatistics).forEach((statistics) => {
    statistics.average = Number((statistics.average / statistics.students).toFixed(2));
  });

  const totalMarks = results.reduce((total, result) => total + result.marks, 0);
  const rankedStudents = [...studentAverages].sort((first, second) => second.average - first.average);

  return {
    totalStudents: users.length,
    totalCourses: courses.length,
    overallAverageMarks: results.length
      ? Number((totalMarks / results.length).toFixed(2))
      : 0,
    highestPerformingStudent: rankedStudents[0] ?? null,
    failedStudents: studentAverages.filter((student) => student.average < 50).length,
    departmentStatistics
  };
}

async function loadDashboard(fetchImplementation = fakeFetch) {
  const [users, courses, results] = await Promise.all([
    getJSON('/users', fetchImplementation),
    getJSON('/courses', fetchImplementation),
    getJSON('/results', fetchImplementation)
  ]);
  return createDashboard(users, courses, results);
}

function assertCondition(condition, message) {
  if (!condition) throw new Error(message);
}

async function runDashboardExamples() {
  const requestedURLs = [];
  const trackingFetch = (url) => {
    requestedURLs.push(url);
    return fakeFetch(url);
  };

  const dashboard = await loadDashboard(trackingFetch);
  assertCondition(requestedURLs.length === 3, 'All three independent requests should start');
  assertCondition(dashboard.totalStudents === 4, 'Student count');
  assertCondition(dashboard.totalCourses === 3, 'Course count');
  assertCondition(dashboard.overallAverageMarks === 74.2, 'Overall average');
  assertCondition(dashboard.highestPerformingStudent.name === 'Sara', 'Top student');
  assertCondition(dashboard.failedStudents === 1, 'Failed student count');
  assertCondition(dashboard.departmentStatistics.CS.students === 2, 'Department statistics');

  const expectedFailures = [
    ['/not-found', HTTPError],
    ['/server-error', HTTPError],
    ['/network-error', TypeError],
    ['/invalid-json', SyntaxError]
  ];
  for (const [url, ErrorType] of expectedFailures) {
    let caughtError;
    try {
      await getJSON(url, fakeFetch);
    } catch (error) {
      caughtError = error;
    }
    assertCondition(caughtError instanceof ErrorType, `Expected ${ErrorType.name} for ${url}`);
  }

  let timeoutFailure;
  try {
    await fetchWithTimeout('/slow', 10, fakeFetch);
  } catch (error) {
    timeoutFailure = error;
  }
  assertCondition(timeoutFailure instanceof TimeoutError, 'Slow response should time out');
  assertCondition((await fetchWithTimeout('/users', 100, fakeFetch)).length === 4, 'Fast request should pass');
  console.log(dashboard);
  console.log('Task 8 API and timeout examples passed.');
}

runDashboardExamples().catch((error) => {
  console.error(`${error.name}: ${error.message}`);
  process.exitCode = 1;
});
