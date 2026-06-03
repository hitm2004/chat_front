import {
  useEffect,
  useState,
  useRef,
} from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";

const ENDPOINT = "http://localhost:5000";

let socket;

const Chats = () => {

  const [user, setUser] = useState();
  const [chats, setChats] = useState([]);

  const [selectedChat, setSelectedChat] = useState(null);
  const selectedChatRef = useRef();
  const messagesEndRef = useRef();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  const [typing, setTyping] = useState(false);
const [isTyping, setIsTyping] = useState(false);

const [onlineUsers, setOnlineUsers] = useState([]);

const [notifications, setNotifications] = useState([]);
const [search, setSearch] = useState("");
const [searchResults, setSearchResults] = useState([]);

const [groupChatName, setGroupChatName] = useState("");
const [selectedUsers, setSelectedUsers] = useState([]);
const [groupSearch, setGroupSearch] = useState("");
const [groupSearchResults, setGroupSearchResults] = useState([]);
const [showGroupModal, setShowGroupModal] = useState(false);

  const navigate = useNavigate();



  useEffect(() => {

  messagesEndRef.current?.scrollIntoView({
    behavior: "smooth",
  });

}, [messages]);

  useEffect(() => {

  selectedChatRef.current = selectedChat;

}, [selectedChat]);

  useEffect(() => {


    const userInfo = JSON.parse(localStorage.getItem("userInfo"));

    if (!userInfo) {
      navigate("/");
    } else {

      setUser(userInfo);

      socket = io(ENDPOINT);

      socket.emit("setup", userInfo);

      socket.on("connected", () => {
        console.log("Socket connected");
      });

      socket.on("online users", (users) => {

  setOnlineUsers(users);

});

    socket.on("message received", async (newMessage) => {

  if (
   selectedChatRef.current &&
selectedChatRef.current._id === newMessage.chat._id
  ) {

    setMessages((prev) => {

      const exists = prev.find(
        (m) => m._id === newMessage._id
      );

      if (exists) return prev;

      return [...prev, newMessage];
    });

    setTimeout(async () => {

  try {

    await axios.put(
      "http://localhost:5000/api/message/seen",
      {
        chatId: newMessage.chat._id,
      },
      {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );

    socket.emit(
      "messages seen",
      newMessage.chat._id
    );

  } catch (error) {

    console.log(error);

  }

}, 300);

    try {

      await axios.put(
        "http://localhost:5000/api/message/seen",
        {
          chatId: newMessage.chat._id,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      socket.emit(
        "messages seen",
        newMessage.chat._id
      );

    } catch (error) {

      console.log(error);

    }

  } else {

    setNotifications((prev) => {

      const exists = prev.find(
        (n) => n._id === newMessage._id
      );

      if (exists) return prev;

      return [newMessage, ...prev];
    });

  }

});

      socket.on("typing", () => {
    console.log("TYPING RECEIVED");
  setIsTyping(true);
});

socket.on("stop typing", () => {
  setIsTyping(false);
});

 socket.on("messages seen", async () => {

  if (!selectedChatRef.current) return;

  try {

    const config = {
      headers: {
        Authorization: `Bearer ${user.token}`,
      },
    };

    const { data } = await axios.get(
      `http://localhost:5000/api/message/${selectedChatRef.current._id}`,
      config
    );

    setMessages(data);

  } catch (error) {

    console.log(error);

  }

});

      fetchChats(userInfo);
    }

  }, []);

  const fetchChats = async (userInfo) => {

    try {

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.get(
        "http://localhost:5000/api/chat",
        config
      );

      setChats(data);

    } catch (error) {
      console.log(error);
    }
  };

  const fetchMessages = async (chat) => {

    if (!chat) return;

    try {

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.get(
        `http://localhost:5000/api/message/${chat._id}`,
        config
      );

      setMessages(data);

      selectedChatRef.current = chat;

      await axios.put(
  "http://localhost:5000/api/message/seen",
  {
    chatId: chat._id,
  },
  config
);

socket.emit("messages seen", chat._id);

      if (socket) {
        socket.emit("join chat", chat._id);
      }

    } catch (error) {
      console.log(error);
    }
  };

  const typingHandler = (e) => {

  setNewMessage(e.target.value);

  if (!socket || !selectedChat) return;

  if (!typing) {

    setTyping(true);

    console.log("EMITTING TYPING");
    socket.emit("typing", selectedChat._id);

  }

  let lastTypingTime = new Date().getTime();

  const timerLength = 3000;

  setTimeout(() => {

    const timeNow = new Date().getTime();

    const timeDiff = timeNow - lastTypingTime;

    if (timeDiff >= timerLength && typing) {

      socket.emit("stop typing", selectedChat._id);

      setTyping(false);

    }

  }, timerLength);
};

  const sendMessage = async () => {

    if (!newMessage || !selectedChat) return;

    try {

      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.post(
        "http://localhost:5000/api/message",
        {
          content: newMessage,
          chatId: selectedChat._id,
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

  const handleSearch = async () => {

  if (!search) return;

  try {

    const config = {
      headers: {
        Authorization: `Bearer ${user.token}`,
      },
    };

    const { data } = await axios.get(
      `http://localhost:5000/api/users?search=${search}`,
      config
    );

    setSearchResults(data);

  } catch (error) {
    console.log(error);
  }
};

const accessChat = async (userId) => {

  try {

    const config = {
      headers: {
        "Content-type": "application/json",
        Authorization: `Bearer ${user.token}`,
      },
    };

    const { data } = await axios.post(
      "http://localhost:5000/api/chat",
      { userId },
      config
    );

    const exists = chats.find(
      (c) => c._id === data._id
    );

    if (!exists) {
      setChats([data, ...chats]);
    }

    setSelectedChat(data);

    fetchMessages(data);

  } catch (error) {
    console.log(error);
  }
};


const getSender = (users) => {

  return users.find(
    (u) => u._id !== user._id
  )?.username;

};

const handleGroupSearch = async (query) => {

  setGroupSearch(query);

  if (!query) return;

  try {

    const config = {
      headers: {
        Authorization: `Bearer ${user.token}`,
      },
    };

    const { data } = await axios.get(
      `http://localhost:5000/api/users?search=${query}`,
      config
    );

    setGroupSearchResults(data);

  } catch (error) {
    console.log(error);
  }
};

const handleAddUser = (userToAdd) => {

  const exists = selectedUsers.find(
    (u) => u._id === userToAdd._id
  );

  if (exists) return;

  setSelectedUsers([...selectedUsers, userToAdd]);
};

const handleRemoveUser = (userToRemove) => {

  setSelectedUsers(
    selectedUsers.filter(
      (u) => u._id !== userToRemove._id
    )
  );
};

const handleCreateGroup = async () => {

  if (!groupChatName || !selectedUsers.length) {
    return alert("Please fill all fields");
  }

  try {

    const config = {
      headers: {
        Authorization: `Bearer ${user.token}`,
      },
    };

    const { data } = await axios.post(
      "http://localhost:5000/api/chat/group",
      {
        name: groupChatName,
        users: JSON.stringify(
          selectedUsers.map((u) => u._id)
        ),
      },
      config
    );

    setChats([data, ...chats]);

    setShowGroupModal(false);

    setGroupChatName("");
    setSelectedUsers([]);
    setGroupSearch("");
    setGroupSearchResults([]);

  } catch (error) {
    console.log(error);
  }
};

  return (

    <div className="flex h-screen bg-gray-900 text-white">

      {/* SIDEBAR */}

      <div className="
  w-[340px]
  border-r border-gray-800
  bg-[#0B1424]
  p-4
  flex flex-col
">

    <div className="mb-5">

  {/* TOP ROW */}

 <div className="flex items-center justify-between">

  {/* LEFT */}

  <h2 className="text-3xl font-bold tracking-tight">
    My Chats
  </h2>

  {/* RIGHT */}

  <div className="flex items-center gap-3">

    {/* NOTIFICATIONS */}

    <div className="relative">

      <button
        className="
          h-10 w-10 rounded-xl
          bg-gray-800 hover:bg-gray-700
          flex items-center justify-center
          transition-all
        "
      >
        🔔
      </button>

      {notifications.length > 0 && (

        <div
          className="
            absolute -top-1 -right-1
            bg-red-500 text-white
            text-xs w-5 h-5
            rounded-full flex items-center justify-center
          "
        >

          {notifications.length}

        </div>

      )}

    </div>

    {/* USER AVATAR */}


<div
  onClick={() => navigate("/settings")}
  className="cursor-pointer"
>
    <img
      src={user?.pic}
      alt=""
      className="
        w-10 h-10 rounded-full
        object-cover border border-gray-700
      "
    />
    </div>

    {/* LOGOUT -----> moved to profile*/}

  </div>

</div>

  {/* DIVIDER */}

  <div className="mt-4 border-b border-gray-800"></div>

  {/* GROUP BUTTON */}

  <div className="mt-4">

    <button
      onClick={() => setShowGroupModal(true)}
      className="
        h-10 px-4 rounded-xl
        bg-green-600 hover:bg-green-700
        text-sm font-medium
        transition-all
      "
    >
      + New Group
    </button>

  </div>

</div>

{/* SEARCH BAR */}

<div className="flex gap-2 mb-4">

  <input
    type="text"
    placeholder="Search users..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
   className="
  flex-1 h-11 px-4
  rounded-xl
  bg-gray-800
  text-sm
  outline-none
  border border-gray-700
  focus:border-blue-500
"
  />

  <button
    onClick={handleSearch}
   className="
  h-11 px-4
  rounded-xl
  bg-blue-600 hover:bg-blue-700
  text-sm font-medium
  transition-all
"
  >
    Go
  </button>

</div>

{/* SEARCH RESULTS */}

<div className="mt-4 space-y-2">

  {searchResults.map((u) => (

    <div
      key={u._id}
      onClick={() => accessChat(u._id)}
      className="
        p-3 bg-gray-700 rounded-xl
        cursor-pointer hover:bg-gray-600
      "
    >

      <div className="font-semibold">
        {u.name}
      </div>

      <div className="text-sm text-gray-300">
        @{u.username}
      </div>

    </div>

  ))}

</div> 

{showGroupModal && (

  <div className="
    mt-4 p-4 rounded-2xl
    bg-gray-800 space-y-4
  ">

    <h3 className="text-xl font-bold">
      Create Group Chat
    </h3>

    <input
      type="text"
      placeholder="Group Name"
      value={groupChatName}
      onChange={(e) =>
        setGroupChatName(e.target.value)
      }
      className="
        w-full p-3 rounded-xl
        bg-gray-700 outline-none
      "
    />

    <input
      type="text"
      placeholder="Search Users"
      value={groupSearch}
      onChange={(e) =>
        handleGroupSearch(e.target.value)
      }
      className="
        w-full p-3 rounded-xl
        bg-gray-700 outline-none
      "
    />

    {/* SELECTED USERS */}

    <div className="flex flex-wrap gap-2">

      {selectedUsers.map((u) => (

        <div
          key={u._id}
          onClick={() => handleRemoveUser(u)}
          className="
            px-3 py-1 rounded-full
            bg-blue-600 cursor-pointer
          "
        >
          {u.username} ✕
        </div>

      ))}

    </div>

    {/* SEARCH RESULTS */}

    <div className="space-y-2 max-h-[150px] overflow-y-auto">

      {groupSearchResults.map((u) => (

        <div
          key={u._id}
          onClick={() => handleAddUser(u)}
          className="
            p-3 rounded-xl
            bg-gray-700 cursor-pointer
            hover:bg-gray-600
          "
        >

          <div>{u.name}</div>

          <div className="text-sm text-gray-300">
            @{u.username}
          </div>

        </div>

      ))}

    </div>

    <button
      onClick={handleCreateGroup}
      className="
        w-full p-3 rounded-xl
        bg-green-600 hover:bg-green-700
      "
    >
      Create Group
    </button>

  </div>

)}

        {chats.map((chat) => (

          <div
            key={chat._id}
            onClick={() => {
              setSelectedChat(chat);
              fetchMessages(chat);
            }}
            className={`
  p-4 mb-3 rounded-2xl cursor-pointer
  border border-transparent
  transition-all duration-200
              ${
                selectedChat?._id === chat._id
                  ? "bg-blue-600"
                 : "bg-gray-800 hover:bg-gray-750"
              }
            `}
          >

          <div className="flex items-center justify-between">

  {/* LEFT SIDE */}

  <div className="flex items-center gap-3">

    {/* AVATAR */}

    <img
      src={
        chat.isGroupChat
          ? "https://cdn-icons-png.flaticon.com/512/6387/6387945.png"
          : chat.users.find(
              (u) => u._id !== user?._id
            )?.pic
      }
      alt=""
      className="
        w-12 h-12 rounded-full
        object-cover
      "
    />

    {/* USER INFO */}

    <div>

      <div className="font-semibold text-[15px]">

        {chat.isGroupChat
          ? chat.chatName
          : getSender(chat.users)}

      </div>

      {!chat.isGroupChat && (

        <div className="text-xs text-gray-400">

          @{

            chat.users.find(
              (u) => u._id !== user?._id
            )?.username

          }

        </div>

      )}

    </div>

  </div>

  {/* ONLINE DOT */}

  {chat.users?.some(
    (u) =>
      u._id !== user?._id &&
      onlineUsers.includes(u._id)
  ) && (

    <div className="w-3 h-3 bg-green-500 rounded-full"></div>

  )}

</div>

          </div>

        ))}

      </div>

      {/* CHAT AREA */}

     <div className="
  flex flex-col flex-1
  bg-[#071226]
">

        {/* HEADER */}

       <div className="
  h-20 px-6
  border-b border-gray-800
  flex items-center
  text-2xl font-bold
  bg-[#0B1424]
">

          {selectedChat
  ? (
      selectedChat.isGroupChat
        ? selectedChat.chatName
        : getSender(selectedChat.users)
    )
  : "Select a Chat"}


        </div>

        {/* MESSAGES */}

       <div className="
  flex-1 overflow-y-auto
  px-6 py-4
  space-y-4
">

          {messages.map((m) => (

            <div
              key={m._id}
              className={`
                max-w-[60%] p-3 rounded-2xl
                ${
                  m.sender._id === user?._id
                    ? "bg-blue-600 ml-auto"
                    : "bg-gray-700"
                }
              `}
            >

             <div className="flex items-start gap-3">

  {/* AVATAR */}

  {m.sender._id !== user?._id && (

    <img
      src={m.sender.pic}
      alt=""
      className="
        w-8 h-8 rounded-full
        object-cover
      "
    />

  )}

  {/* MESSAGE */}

  <div>

    <div className="text-sm font-semibold mb-1">
      @{m.sender.username}
    </div>

    <div>
      {m.content}

      {m.sender._id === user?._id && (

  <div className="
    text-xs mt-1 text-right
    text-gray-300
  ">

    {m.seenBy?.length > 1
      ? "✓✓ Seen"
      : "✓ Sent"}

  </div>

)}
    </div>

  </div>

</div>

            </div>

          ))}

          <div ref={messagesEndRef}></div>

        </div>

        {isTyping && (

  <div className="px-4 py-2 text-sm text-gray-400">

    Typing...

  </div>

)}

        {/* INPUT */}

        {selectedChat && (

          <div className="
  p-4 border-t border-gray-800
  bg-[#0B1424]
  flex gap-3
">

            <input
              type="text"
              value={newMessage}
             onChange={typingHandler}
              placeholder="Type a message..."
              className="
  flex-1 h-12 px-4
  rounded-2xl
  bg-gray-800
  outline-none
  border border-gray-700
  focus:border-blue-500
"
            />

            <button
              onClick={sendMessage}
              className="
  h-12 px-6 rounded-2xl
  bg-blue-600 hover:bg-blue-700
  font-medium
  transition-all
"
            >
              Send
            </button>

          </div>

        )}

      </div>

    </div>
  );
};

export default Chats;