import React, { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { addMessage } from "./redux/chatSlice";
import { socket } from "./socket";

function Chat() {
  const [message, setMessage] = useState("");
  const messages = useSelector((state) => state.chat.messages);
  const dispatch = useDispatch();
  const chatEndRef = useRef(null);

  useEffect(() => {
    // Attach listener only once
    const handleReceive = (data) => {
      const isSelf = data.sender === socket.id;
      dispatch(addMessage({ ...data, self: isSelf }));
    };

    socket.on("receive_message", handleReceive);

    return () => {
      socket.off("receive_message", handleReceive);
    };
  }, [dispatch]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (message.trim() !== "") {
      const msgData = {
        message,
        time: new Date().toLocaleTimeString(),
        sender: socket.id,
      };
      // DO NOT dispatch locally — server will broadcast it
      socket.emit("send_message", msgData);
      setMessage("");
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{ backgroundColor: "#e5ddd5" }}
    >
      <div
        className="card shadow"
        style={{
          width: "360px",
          height: "600px",
          borderRadius: "10px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          className="card-header d-flex align-items-center"
          style={{
            backgroundColor: "#075e54",
            color: "white",
            borderTopLeftRadius: "10px",
            borderTopRightRadius: "10px",
          }}
        >
          <img
            src="https://cdn-icons-png.flaticon.com/512/149/149071.png"
            alt="profile"
            className="rounded-circle me-2"
            width="40"
            height="40"
          />
          <h6 className="mb-0">Chat App</h6>
        </div>

        {/* Chat Body */}
        <div
          className="card-body flex-grow-1 overflow-auto"
          style={{ padding: "10px", backgroundColor: "#ece5dd" }}
        >
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`d-flex mb-2 ${
                msg.self ? "justify-content-end" : "justify-content-start"
              }`}
            >
              {!msg.self && (
                <img
                  src="https://cdn-icons-png.flaticon.com/512/149/149071.png"
                  alt="user"
                  className="rounded-circle me-2"
                  width="30"
                  height="30"
                />
              )}
              <div
                className={`p-2 rounded-3 ${
                  msg.self ? "bg-success text-white" : "bg-white text-dark"
                }`}
                style={{ maxWidth: "70%" }}
              >
                <div>{msg.message}</div>
                <small
                  className="d-block text-muted"
                  style={{ fontSize: "0.7rem", textAlign: "right" }}
                >
                  {msg.time}
                </small>
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Footer Input */}
        <div
          className="card-footer d-flex align-items-center"
          style={{ padding: "10px", backgroundColor: "#f0f0f0" }}
        >
          <input
            type="text"
            className="form-control rounded-pill me-2"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message"
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button
            className="btn btn-success rounded-circle px-3"
            onClick={sendMessage}
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}

export default Chat;
