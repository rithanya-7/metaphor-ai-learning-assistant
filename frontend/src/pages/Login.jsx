
import { useState } from "react"

import { Link, useNavigate } from "react-router-dom"

import axios from "axios"

import "./Auth.css"

function Login() {

    const navigate = useNavigate()

    const [email, setEmail] = useState("")

    const [password, setPassword] = useState("")

    const loginUser = async () => {

        try {

            const response = await axios.post(

                "http://127.0.0.1:8000/login",

                {},

                {
                    params: {

                        email,

                        password
                    }
                }
            )

            // SAVE TOKEN

            localStorage.setItem(

                "token",

                response.data.access_token
            )

            // SAVE INTEREST

            localStorage.setItem(

                "interest",

                response.data.interest
            )

            alert("Login Successful")

            navigate("/dashboard")

        } catch (error) {

            console.log(error)

            alert("Login Failed")
        }
    }

    return (

        <div className="auth-container">

            <div className="auth-box">

                <h1>
                    Login 🚀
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

                <button onClick={loginUser}>
                    Login
                </button>

                <p>

                    Don't have an account?

                    <Link to="/register">
                        Register
                    </Link>

                </p>

            </div>

        </div>
    )
}

export default Login
