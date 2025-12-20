import React from 'react'
import api from '../lib/axios'
import { useState } from 'react'
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const Register = () => {
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const navigate = useNavigate()

    const handleSubmit = async (e) => {

        e.preventDefault()
        try {
            const response = await api.post("/auth/register", {
                name,
                email,
                password
            })
            toast.success("User Registered successfully! Please Login.")
            console.log(response.data)
            navigate("/")
        }
        catch (err) {
            console.log(err)
            toast.error(err.response?.data?.message || "Registration Failed");
        }
    }

    return (
        <div className="flex flex-col items-center justify-center h-screen gap-4 p-4 w-full">
            <h1 className='text-xl font-bold'>Register</h1>
            <form className="flex flex-col gap-2 w-1/3 rounded-lg border border-gray-300 shadow-lg border-radius-md p-5" onSubmit={handleSubmit}>
                <label htmlFor="name">Name: </label>
                <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="border border-gray-300 p-2 rounded-md w-full"
                    required
                />
                <label htmlFor="email">Email: </label>
                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="border border-gray-300 p-2 rounded-md w-full"
                    required
                />
                <label htmlFor="password">Password: </label>
                <input
                    type="password"
                    placeholder="Enter your password (min 8 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="border border-gray-300 p-2 rounded-md w-full"
                    required
                />
                <button
                    type="submit"
                    className="border border-black px-6 py-3 rounded-lg bg-white text-black hover:bg-gray-700 hover:text-white transition duration-100 ease-in-out"
                >
                    Register
                </button>
            </form>
            <p>Already have an account? <Link className="text-blue-500 hover:underline" to="/">Login</Link></p>
        </div>
    )
}

export default Register