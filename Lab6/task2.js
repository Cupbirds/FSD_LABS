function getStudentDetails(contactPromise, academicPromise) {
  return Promise.all([contactPromise, academicPromise]).then(([contact, academic]) => {
    if (!contact.email || !academic.program) {
      throw new Error('Student details are invalid');
    }

    return { ...contact, ...academic };
  });
}

const validContact = Promise.resolve({
  email: 'sara@example.com',
  phone: '03001234567'
});
const validAcademic = Promise.resolve({
  program: 'BSCS',
  year: 2
});

getStudentDetails(validContact, validAcademic)
  .then((details) => console.log('Accepted:', details))
  .catch((error) => console.log('Rejected:', error.message));

const contact = Promise.resolve({ email: 'ali@example.com' });
const invalidAcademic = Promise.resolve({ program: '' });

getStudentDetails(contact, invalidAcademic)
  .then((details) => console.log('Accepted:', details))
  .catch((error) => console.log('Rejected:', error.message));
