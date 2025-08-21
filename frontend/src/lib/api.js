const API = 'http://localhost:8000'

export async function post(path, body){
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(body)
  })
  if(!res.ok){
    const txt = await res.text()
    throw new Error(txt || res.statusText)
  }
  return res.json()
}
