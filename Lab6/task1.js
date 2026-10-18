async function getUser(url, fetchFunction) {
  const response = await fetchFunction(url);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  const user = await response.json();
  if (!user || !user.id || !user.name) {
    throw new Error('Invalid user data');
  }

  return user;
}

async function fakeFetch(url) {
  if (url === '/users/1') {
    return {
      ok: true,
      status: 200,
      json: async () => ({ id: 1, name: 'Ali' })
    };
  }

  return {
    ok: false,
    status: 404,
    json: async () => ({})
  };
}

async function main() {
  try {
    const user = await getUser('/users/1', fakeFetch);
    console.log(user);
  } catch (error) {
    console.log(error.message);
  }

  try {
    await getUser('/users/404', fakeFetch);
  } catch (error) {
    console.log(error.message);
  }
}

main();
