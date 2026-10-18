import assert from 'node:assert/strict';

function updateStudentProfile(student, update) {
  if (student === null || typeof student !== 'object' || Array.isArray(student)) {
    throw new TypeError('Student must be an object');
  }
  if (update === null || typeof update !== 'object' || Array.isArray(update)) {
    throw new TypeError('Update must be an object');
  }

  const {
    address: updatedAddress,
    contact: updatedContact,
    ...topLevelUpdates
  } = update;

  if (updatedAddress !== undefined && updatedAddress !== null
    && (typeof updatedAddress !== 'object' || Array.isArray(updatedAddress))) {
    throw new TypeError('Updated address must be an object');
  }
  if (updatedContact !== undefined && updatedContact !== null
    && (typeof updatedContact !== 'object' || Array.isArray(updatedContact))) {
    throw new TypeError('Updated contact must be an object');
  }

  return {
    ...student,
    ...topLevelUpdates,
    address: {
      ...(student.address ?? {}),
      ...(updatedAddress ?? {})
    },
    contact: {
      ...(student.contact ?? {}),
      ...(updatedContact ?? {})
    }
  };
}

function getProfileSummary({
  name = 'Unnamed student',
  address: { city: cityName = 'Unknown city' } = {},
  ...otherProfileFields
}) {
  return { name, cityName, otherProfileFields };
}

function makeAuditMessage(action, ...labels) {
  return `${action}: ${labels.join(', ')}`;
}

const student = {
  id: 101,
  name: 'Ali',
  marks: 0,
  scholarship: false,
  note: '',
  address: { city: 'Islamabad', sector: 'F-10' },
  contact: { email: 'ali@university.edu' }
};

const update = {
  name: 'Ali Khan',
  address: { city: 'Rawalpindi' },
  contact: { phone: '03001234567' }
};

const updatedStudent = updateStudentProfile(student, update);
const [firstProfile, ...otherProfiles] = [updatedStudent, student];
const { name: displayName, marks = 100, scholarship = true } = firstProfile;
const phone = firstProfile.contact?.phone ?? 'Not provided';
const absentValue = firstProfile.missingValue ?? 'Default value';
const summary = getProfileSummary(firstProfile);

assert.equal(updatedStudent.name, 'Ali Khan');
assert.equal(updatedStudent.address.city, 'Rawalpindi');
assert.equal(updatedStudent.address.sector, 'F-10');
assert.equal(updatedStudent.contact.email, 'ali@university.edu');
assert.equal(updatedStudent.contact.phone, '03001234567');
assert.equal(updatedStudent.marks, 0);
assert.equal(updatedStudent.scholarship, false);
assert.equal(updatedStudent.note, '');
assert.equal(student.address.city, 'Islamabad');
assert.equal(displayName, 'Ali Khan');
assert.equal(marks, 0);
assert.equal(scholarship, false);
assert.equal(phone, '03001234567');
assert.equal(absentValue, 'Default value');
assert.equal(summary.cityName, 'Rawalpindi');
assert.equal(otherProfiles.length, 1);
assert.equal(firstProfile, updatedStudent);

console.log(updatedStudent);
console.log(makeAuditMessage('Updated profile', displayName, phone));
