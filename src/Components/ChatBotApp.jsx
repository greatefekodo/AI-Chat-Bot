import React, {  useEffect, useRef, useState } from "react";
import "./ChatBotStart.css";
import Picker from '@emoji-mart/react';
import data from '@emoji-mart/data';

const ChatBotApp = ({
    onGoBack,
    chats,
    setChats,
    activeChat,
    setActiveChat,
    onNewChat,
}) => {

    const apiKey = import.meta.env.VITE_API_KEY;
    const [inputValue, setInputValue] = useState("");
    const [messages, setMessages] = useState([]);
    const [isTyping, setIsTyping] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [showChatList, setShowChatList] = useState(false);
    const chatEndRef = useRef(null);


    useEffect(() => {
        const activeChatObj = chats.find((chat) => chat.id === activeChat);
        setMessages(activeChatObj ? activeChatObj.messages : []);
    }, [activeChat, chats]);

    useEffect(() => {
        if (activeChat) {
            const storedMessages = JSON.parse(localStorage.getItem(activeChat)) || [];
            setMessages(storedMessages);
        }
    }, [activeChat]);

    const handleEmojiSelect = (emoji) => {
        setInputValue((prevInput) => prevInput + emoji.native);
    };

    const handleInputChange = (e) => {
        setInputValue(e.target.value);
    };

    const sendMessage = async () => {
        if (inputValue.trim() === "") return;

        const newMessage = {
            type: "prompt",
            text: inputValue,
            timestamp: new Date().toLocaleTimeString(),
        };

        if (!activeChat) {
            onNewChat(inputValue);
            setInputValue("");
            return;
        }

        const updatedMessages = [...messages, newMessage];
        setMessages(updatedMessages);
        localStorage.setItem(activeChat, JSON.stringify(updatedMessages));
        setInputValue("");

        const updatedChats = chats.map((chat) =>
            chat.id === activeChat ? { ...chat, messages: updatedMessages } : chat
        );

        setChats(updatedChats);
        localStorage.setItem("chats", JSON.stringify(updatedChats));
        setIsTyping(true);

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: "llama-3.1-8b-instant",
                messages: [
                    { role: "user", content: inputValue }
                ],
                max_tokens: 500,
            }),
        });

        const data = await response.json();
        const chatResponse = data.choices[0].message.content.trim();

        const newResponse = {
            type: "response",
            text: chatResponse,
            timestamp: new Date().toLocaleTimeString(),
        }

        const updatedMessagesWithResponse = [...updatedMessages, newResponse];
        setMessages(updatedMessagesWithResponse);
        localStorage.setItem(activeChat, JSON.stringify(updatedMessagesWithResponse));
        setIsTyping(false);

        const updatedChatsWithResponse = chats.map((chat) => {
            if (chat.id === activeChat) {
                return { ...chat, messages: updatedMessagesWithResponse };
            }
            return chat;
        })
        setChats(updatedChatsWithResponse);
        localStorage.setItem("chats", JSON.stringify(updatedChatsWithResponse));

    };




    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            sendMessage();
        }
    };

    const handleDeleteChat = (id) => {
        const updatedChats = chats.filter((chat) => chat.id !== id);
        setChats(updatedChats);
        localStorage.setItem("chats", JSON.stringify(updatedChats));
        localStorage.removeItem(id);

        if (id === activeChat) {
            setActiveChat(updatedChats.length ? updatedChats[0].id : null);
        }
    };

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    return (
        <div className="chat-app">
            <div className= {`chat-list ${showChatList ? "show" : ""}`}>
                <div className="chat-list-header">
                    <h2>Chat List</h2>

                    <i
                        className="bx bx-edit-alt new-chat"
                        onClick={() => onNewChat()}
                    ></i>
                    <i className="bx bx-x-circle close-list" onClick={() => setShowChatList(false)}></i>
                </div>

                {chats.map((chat) => (
                    <div
                        key={chat.id}
                        className={`chat-list-item ${chat.id === activeChat ? "active" : ""
                            }`}
                        onClick={() => setActiveChat(chat.id)}
                    >
                        <h4>
                            {chat.messages.length > 0
                                ? chat.messages[0].text.length > 40
                                    ? chat.messages[0].text.slice(0, 40) + "..."
                                    : chat.messages[0].text
                                : chat.displayId}
                        </h4>
                        <i
                            className="bx bx-x-circle"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteChat(chat.id);
                            }}
                        ></i>
                    </div>
                ))}
            </div>

            <div className="chat-window">
                <div className="chat-title">
                    <h3>Chat with AI</h3>
                    <i className="bx bx-menu" onClick={() => setShowChatList(true)}></i>
                    <i className="bx bx-arrow-back arrow" onClick={onGoBack}></i>
                </div>

                <div className="chat">
                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={msg.type === "prompt" ? "prompt" : "response"}
                        >
                            {msg.text}
                            <span>{msg.timestamp}</span>
                        </div>
                    ))}

                    {isTyping && (
                        <div className="typing">Typing...</div>
                    )}
                    
                    <div ref={chatEndRef}></div>
                </div>

                <form className="msg-form" onSubmit={(e) => e.preventDefault()}>
                    <i className="fa-solid fa-face-smile emoji" onClick={()=> setShowEmojiPicker((prev) => !prev)}></i>
                    {showEmojiPicker && (
                        <div className="picker">
                            <Picker data={data} onEmojiSelect={handleEmojiSelect} />
                        </div>
                    )}
                    {/* <textarea
                        className="msg-input"
                        placeholder="Type a message..."
                        value={inputValue}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        rows={1}
                    /> */}

                    <input
                        className="msg-input"
                        placeholder="Type a message..."
                        value={inputValue}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        onFocus={() => setShowEmojiPicker(false)}
                    />
                    <i className="fa-solid fa-paper-plane" onClick={sendMessage}></i>
                </form>
            </div>
        </div>
    );
};

export default ChatBotApp;
