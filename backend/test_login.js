(async () => {
  const res = await fetch('http://127.0.0.1:5001/api/auth/login', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({email:'testuser@example.com', password:'pwd12345'})
  });
  const text = await res.text();
  console.log('status', res.status);
  console.log('body', text);
})();
