import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Settings = () => {

  const navigate = useNavigate();

  const userInfo = JSON.parse(
    localStorage.getItem("userInfo")
  );

  const [name, setName] = useState(userInfo.name);
  const [username, setUsername] = useState(userInfo.username);
  const [pic, setPic] = useState(userInfo.pic);

  const handleSave = async () => {

    try {

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.put(
        "http://localhost:5000/api/users/profile",
        {
          name,
          username,
          pic,
        },
        config
      );

      localStorage.setItem(
        "userInfo",
        JSON.stringify(data)
      );

      alert("Profile Updated");

      navigate("/chats");

    } catch (error) {

      console.log(error);

    }
  };

  const handleLogout = () => {

  localStorage.removeItem("userInfo");

  navigate("/");

};

  return (

    <div className="
      min-h-screen bg-gray-900 text-white
      flex items-center justify-center
    ">

      <div className="
        bg-[#0B1424]
        w-[450px]
        rounded-3xl
        p-8
        space-y-6
      ">

        <h2 className="text-3xl font-bold">
          Settings
        </h2>

        <div className="flex justify-center">

          <img
            src={pic}
            alt=""
            className="
              w-28 h-28 rounded-full
              object-cover border-4 border-blue-500
            "
          />

        </div>

        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="
            w-full h-12 px-4 rounded-2xl
            bg-gray-800 outline-none
          "
        />

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="
            w-full h-12 px-4 rounded-2xl
            bg-gray-800 outline-none
          "
        />

        <input
          type="text"
          placeholder="Profile Picture URL"
          value={pic}
          onChange={(e) => setPic(e.target.value)}
          className="
            w-full h-12 px-4 rounded-2xl
            bg-gray-800 outline-none
          "
        />

        <button
          onClick={handleSave}
          className="
            w-full h-12 rounded-2xl
            bg-blue-600 hover:bg-blue-700
            font-semibold transition-all
          "
        >
          Save Changes
        </button>

        <button
  onClick={handleLogout}
  className="
    w-full h-12 rounded-2xl
    bg-red-600 hover:bg-red-700
    font-semibold transition-all
  "
>
  Logout
</button>

      </div>

    </div>
  );
};

export default Settings;