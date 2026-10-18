import assert from 'node:assert/strict';

class Person {
  constructor(name, email) {
    this.name = name;
    this.email = email;
  }

  introduce() {
    return `I am ${this.name}. Contact me at ${this.email}.`;
  }
}

class Student extends Person {
  constructor(name, email, rollNo, marks) {
    super(name, email);
    this.rollNo = rollNo;
    this.marks = marks;
  }

  introduce() {
    return `${super.introduce()} My roll number is ${this.rollNo}.`;
  }

  getResult() {
    if (typeof this.marks !== 'number' || !Number.isFinite(this.marks)
      || this.marks < 0 || this.marks > 100) {
      return 'INVALID MARKS';
    }
    return this.marks >= 50 ? 'PASS' : 'FAIL';
  }
}

class FacultyMember extends Person {
  constructor(name, email, employeeId, department) {
    super(name, email);
    this.employeeId = employeeId;
    this.department = department;
  }

  introduce() {
    return `${super.introduce()} I teach in ${this.department} (ID: ${this.employeeId}).`;
  }
}

const users = [
  new Student('Ali', 'ali@university.edu', 'CS-101', 86),
  new FacultyMember('Sara', 'sara@university.edu', 'F-12', 'Computer Science'),
  new Student('Usman', 'usman@university.edu', 'SE-202', 42)
];

const introductions = users.map((user) => user.introduce());
const guest = { name: 'Dr. Ahmed', email: 'ahmed@example.com' };
const guestIntroduction = Person.prototype.introduce.call(guest);

const student = users[0];
const fn = student.introduce;
let detachedMethodError = null;
try {
  fn();
} catch (error) {
  detachedMethodError = error;
}
const safelyBoundIntroduction = student.introduce.bind(student);

assert.equal(introductions.length, 3);
assert.equal(users[0].getResult(), 'PASS');
assert.equal(users[2].getResult(), 'FAIL');
assert.match(guestIntroduction, /Dr\. Ahmed/);
assert.ok(detachedMethodError instanceof TypeError);
assert.match(safelyBoundIntroduction(), /CS-101/);

users.forEach((user) => console.log(user.introduce()));
console.log(guestIntroduction);
console.log(`Detached call: ${detachedMethodError.name}`);
console.log(safelyBoundIntroduction());
