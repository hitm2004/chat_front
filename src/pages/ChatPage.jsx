import { useEffect, useState } from "react";
import io from "socket.io-client";
import axios from "axios";

const ENDPOINT = "http://localhost:5000";

let socket;

const ChatPage = () => {

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  // USER1
  const user = {
    _id: "6a043de26df6341c7e805677",
  };

  // YOUR CHAT ID
  const chatId = "6a04c5b451eeabafd0d604e0";

  useEffect(() => {

    socket = io(ENDPOINT);

    socket.emit("setup", user);

    socket.on("connected", () => {
      console.log("Socket connected");
    });

    socket.on("message received", (message) => {

      console.log("Realtime message:", message);

      setMessages((prev) => [...prev, message]);

    });

  }, []);

  const sendMessage = async () => {

    if (!newMessage) return;

    try {

      const config = {
        headers: {
          Authorization:
            "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhMDQzZGUyNmRmNjM0MWM3ZTgwNTY3NyIsImlhdCI6MTc3ODY2MzAwMywiZXhwIjoxNzgxMjU1MDAzfQ.cQ8Iw0V9ctGEaHNNCQu4t5KdkFMsapRBBrlOEEs9QBE",
        },
      };

      const { data } = await axios.post(
        "http://localhost:5000/api/message",
        {
          content: newMessage,
          chatId,
        },
        config
      );

      socket.emit("new message", data);

      setMessages((prev) => [...prev, data]);

      setNewMessage("");

    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>

      <h2>Realtime Chat</h2>

      <div>

        {messages.map((m, index) => (
          <div key={index}>
            <strong>{m.sender.name}: </strong>
            {m.content}
          </div>
        ))}

      </div>

      <input
        type="text"
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
        placeholder="Type message"
      />

      <button onClick={sendMessage}>
        Send
      </button>

    </div>
  );
};

export default ChatPage;