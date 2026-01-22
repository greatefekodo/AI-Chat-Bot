import React, { use, useEffect, useState } from 'react';
import ChatBotStart from './Components/ChatBotStart';
import ChatBotApp from './Components/ChatBotApp';
import { v4 as uuidv4 } from 'uuid';

const App = () => {
    const [isChatting, setIsChatting] = useState(false);
    const [chats, setChats] = useState([]);
    const [activeChat, setActiveChat] = useState(null);

    useEffect(() => {
        const storedChats = JSON.parse(localStorage.getItem("chats")) || [];
        setChats(storedChats);

        if (storedChats.length > 0) {
            setActiveChat(storedChats[0].id);
        }
    }, []);

    const handleStartChat = () => {
        setIsChatting(true);
        if (chats.length === 0) {
            createNewChat();
        }
    };

    const handleGoBack = () => {
        setIsChatting(false);
    };

    const createNewChat = (initialMessage = "") => {
    const now = new Date();

    //  Remove all empty chats
    const nonEmptyChats = chats.filter(chat => chat.messages.length > 0);

    //  Create the new chat
    const newChat = {
        id: uuidv4(),
        displayId: `Chat ${now.toLocaleDateString("en-GB")} ${now.toLocaleTimeString()}`,
        messages: initialMessage
            ? [{ type: "prompt", text: initialMessage, timestamp: now.toLocaleTimeString() }]
            : [],
    };

    //  Add the new chat on top
    const updatedChats = [newChat, ...nonEmptyChats];

    //  Update state
    setChats(updatedChats);
    setActiveChat(newChat.id);

    //  Persist chats
    localStorage.setItem("chats", JSON.stringify(updatedChats));

    //  Save messages only if there are any
    if (newChat.messages.length > 0) {
        localStorage.setItem(newChat.id, JSON.stringify(newChat.messages));
    }
};


    return (
        <div className='container'>
            {isChatting ? (
                <ChatBotApp
                    onGoBack={handleGoBack}
                    chats={chats}
                    setChats={setChats}
                    activeChat={activeChat}
                    setActiveChat={setActiveChat}
                    onNewChat={createNewChat}
                />
            ) : (
                <ChatBotStart onStartChart={handleStartChat} />
            )}
        </div>
    );
};

export default App;
