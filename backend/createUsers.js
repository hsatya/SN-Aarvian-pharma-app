async function createUsers() {
  try {
    const res1 = await fetch('http://localhost:8080/api/auth/register-dummy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin2@aarvian.com',
        password: 'password123',
        role: 'admin',
        firstName: 'Super',
        lastName: 'Admin'
      })
    });
    const data1 = await res1.json();
    console.log('Admin 2 created:', data1);
  } catch (e) {
    console.error('Failed to create admin2:', e.message);
  }

  try {
    const res2 = await fetch('http://localhost:8080/api/auth/register-dummy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'mr2@aarvian.com',
        password: 'password123',
        role: 'mr',
        firstName: 'John',
        lastName: 'Doe'
      })
    });
    const data2 = await res2.json();
    console.log('MR 2 created:', data2);
  } catch (e) {
    console.error('Failed to create mr2:', e.message);
  }
}

createUsers();
