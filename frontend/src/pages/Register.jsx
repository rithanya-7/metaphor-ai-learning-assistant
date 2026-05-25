import { useState } from "react"

import { Link, useNavigate } from "react-router-dom"

import axios from "axios"

import "./Auth.css"

function Register() {

    const navigate = useNavigate()

    const [email, setEmail] = useState("")

    const [password, setPassword] = useState("")

    const [interest, setInterest] = useState("")

    const registerUser = async () => {

        try {

            await axios.post(

                "http://127.0.0.1:8000/register",

                {},

                {
                    params: {

                        email,

                        password,

                        interest
                    }
                }
            )

            // LOGIN AFTER REGISTER

            const loginResponse = await axios.post(

                "http://127.0.0.1:8000/login",

                {},

                {
                    params: {

                        email,

                        password
                    }
                }
            )

            localStorage.setItem(

                "token",

                loginResponse.data.access_token
            )

            localStorage.setItem(

                "interest",

                interest
            )

            alert(
                "Registration Successful"
            )

            navigate("/dashboard")

        } catch (error) {

            console.log(error)

            alert("Registration Failed")
        }
    }

    return (

        <div className="auth-container">

            <div className="auth-box">

                <h1>
                    Register 🚀
                </h1>

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) =>
                        setEmail(e.target.value)
                    }
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) =>
                        setPassword(e.target.value)
                    }
                />

                <select
                    value={interest}
                    onChange={(e) =>
                        setInterest(e.target.value)
                    }
                >

                    <option value="">
                        Select Interest
                    </option>

                    <option value="Football">
                        Football ⚽
                    </option>

                    <option value="Gaming">
                        Gaming 🎮
                    </option>

                    <option value="Music">
                        Music 🎵
                    </option>

                    <option value="Movies">
                        Movies 🎬
                    </option>

                    <option value="Cricket">
                        Cricket 🏏
                    </option>

                    <option value="Fitness">
                        Fitness 💪
                    </option>

                </select>

                <button onClick={registerUser}>
                    Register
                </button>

                <p>

                    Already have an account?

                    <Link to="/">
                        Login
                    </Link>

                </p>

            </div>

        </div>
    )
}

export default Register
