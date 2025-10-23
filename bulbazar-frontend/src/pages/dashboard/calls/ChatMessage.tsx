
import React from 'react';

export interface LiveSessionTranscribeMessage {
  owner: 'user' | 'assistant';
  content: string;
  timestamp: number;
}



const ChatMessage: React.FC<LiveSessionTranscribeMessage> = ({ content, owner, timestamp }) => {
  return (
    <div className={`flex ${owner === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
        owner === 'user' 
          ? 'bg-gray-200 text-gray-800 rounded-tr-none' 
          : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm'
      }`}>
        <p className="text-sm sm:text-base">{content}</p>
      </div>
    </div>
  );
};

export default ChatMessage;
