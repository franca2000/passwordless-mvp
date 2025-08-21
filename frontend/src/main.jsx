import React from 'react'
import { createRoot } from 'react-dom/client'
import Login from './pages/login.jsx'
import Register from './pages/register.jsx'

function App(){
  const [view, setView] = React.useState('register')
  return (
    <div style={{fontFamily:'Inter, system-ui', maxWidth: 600, margin: '40px auto'}}>
      <h1>Passwordless MVP</h1>
      <div style={{display:'flex', gap:12}}>
        <button onClick={()=>setView('register')}>Registro</button>
        <button onClick={()=>setView('login')}>Login</button>
      </div>
      <div style={{marginTop: 24}}>
        {view === 'register' ? <Register/> : <Login/>}
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App/>)
