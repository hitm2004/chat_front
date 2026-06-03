import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const submitHandler = async () => {

    if (!email || !password) {
      return alert("Please fill all fields");
    }

    try {

      const { data } = await axios.post(
        "http://localhost:5000/api/users/login",
        {
          email,
          password,
        }
      );

      localStorage.setItem(
        "userInfo",
        JSON.stringify(data)
      );

      navigate("/chats");

    } catch (error) {

      alert(
        error.response?.data?.message ||
        "Login failed"
      );

    }
  };

  return (

    <div className="
      h-screen flex items-center justify-center
      bg-gray-900 text-white
    ">

      <div className="
        bg-gray-800 p-10 rounded-2xl
        w-[400px] shadow-2xl
      ">

        <h2 className="
          text-3xl font-bold mb-8 text-center
        ">
          Welcome Back
        </h2>

        <div className="space-y-4">

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="
              w-full p-3 rounded-xl
              bg-gray-700 outline-none
            "
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="
              w-full p-3 rounded-xl
              bg-gray-700 outline-none
            "
          />

          <button
            onClick={submitHandler}
            className="
              w-full p-3 rounded-xl
              bg-blue-600 hover:bg-blue-700
              transition-all duration-200
            "
          >
            Login
          </button>

          <div className="text-center text-gray-400">

            Don't have an account?

            <Link
              to="/signup"
              className="text-blue-400 ml-2"
            >
              Signup
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Login;