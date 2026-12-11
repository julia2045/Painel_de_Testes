import './App.css'
import Login from './Components/Login/Login'
import { Routes, Route, Navigate } from 'react-router-dom'
import Register from './Components/Register/Register'

function App() {

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Register />} />
      {/* <Route path="/projetos" element={<Projects />} />
      <Route path="/" element={<Navigate to="/Home" />} /> */}
    </Routes>
  )
}

export default App
