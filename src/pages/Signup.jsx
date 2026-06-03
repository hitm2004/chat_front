import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const Signup = () => {

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pic, setPic] = useState("");

  const navigate = useNavigate();

  const submitHandler = async () => {

    if (!name || !username || !email || !password) {
      return alert("Please fill all fields");
    }

    try {

      const { data } = await axios.post(
        "http://localhost:5000/api/users/signup",
        {
          name,
          username,
          email,
          password,
          pic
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
        "Signup failed"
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
          Create Account
        </h2>

        <div className="space-y-4">

          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="
              w-full p-3 rounded-xl
              bg-gray-700 outline-none
            "
          />

          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="
              w-full p-3 rounded-xl
              bg-gray-700 outline-none
            "
          />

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

          <input
  type="text"
  placeholder="Profile Picture URL (optional)"
  value={pic}
  onChange={(e) => setPic(e.target.value)}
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
            Signup
          </button>

          <div className="text-center text-gray-400">

            Already have an account?

            <Link
              to="/"
              className="text-blue-400 ml-2"
            >
              Login
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Signup;