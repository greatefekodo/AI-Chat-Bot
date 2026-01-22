import React from 'react'
import './ChatBotApp.css'

const ChatBotStart = ({ onStartChart }) => {
  return (
    <div className='start-page'>
        <button className='start-page-btn' onClick={onStartChart}>Chat AI</button>

    </div>
  )
}

export default ChatBotStart