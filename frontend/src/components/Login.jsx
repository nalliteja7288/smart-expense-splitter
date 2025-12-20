import React, { useState, useEffect } from 'react'
import api from '../lib/axios'
import { Link } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'



const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/home");
    }
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault()
    try {
      const response = await api.post("/auth/login", { email, password })
      const { token, message, ...userData } = response.data

      localStorage.setItem("token", token)
      localStorage.setItem("user", JSON.stringify(userData))

      toast.success(message)
      navigate("/home")
    }
    catch (err) {
      console.error(err)
      toast.error("Login failed: " + (err.response?.data?.message || err.message));
    }
    setEmail('')
    setPassword('')
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4 w-full">
      <h1 className='text-xl font-bold'>Login</h1>
      <form className="flex flex-col gap-2 w-1/4 rounded-lg border border-gray-300 shadow-lg border-radius-md p-5" onSubmit={handleSubmit}>
        <label htmlFor="email">Email: </label>
        <input
          type="email"
          placeholder='Enter your email'
          className="border border-gray-300 p-2 rounded-md w-full"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required />
        <label htmlFor="password">Password: </label>
        <input
          type="password"
          placeholder='Enter your password'
          className="border border-gray-300 p-2 rounded-md w-full"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required />
        <button
          type="submit"
          className="border border-black px-6 py-3 rounded-lg bg-white text-black hover:bg-gray-700 hover:text-white transition duration-100 ease-in-out"
        >
          Login
        </button>
      </form>
      <p>Don't have an account? <Link to="/register" className='text-blue-500 hover:underline'>Register</Link></p>
    </div>
  )
}


export default Login