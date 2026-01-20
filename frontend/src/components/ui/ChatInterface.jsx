import React, { useState, useEffect, useRef } from 'react';
import { Send, User as UserIcon, Clock } from 'lucide-react';
import { chatService } from '../../services/chatService';
import { useAuth } from '../../context/AuthContext';

const ChatInterface = ({ bulkOrderId }) => {
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const scrollRef = useRef(null);

    useEffect(() => {
        const loadHistory = async () => {
            try {
                const history = await chatService.getChatHistory(bulkOrderId);
                if (history.status === 'success') {
                    setMessages(history.data);
                }
            } catch (error) {
                console.error('Failed to load chat history:', error);
            } finally {
                setLoading(false);
            }
        };

        loadHistory();

        // Ensure we are connected before subscribing
        chatService.connect(() => {
            chatService.subscribe(bulkOrderId, (message) => {
                setMessages((prev) => {
                    // Avoid duplicate messages if they somehow come in
                    if (prev.some(m => m.id === message.id)) return prev;
                    return [...prev, message];
                });
            });
        });

        return () => {
            chatService.unsubscribe(bulkOrderId);
        };
    }, [bulkOrderId]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const content = newMessage.trim();

        // Optimistic update
        const tempMessage = {
            id: Date.now(), // Temporary ID
            content: content,
            sender: user,
            timestamp: new Date().toISOString()
        };

        setMessages(prev => [...prev, tempMessage]);
        setNewMessage('');

        chatService.sendMessage(bulkOrderId, user.id, content);
    };

    return (
        <div className="flex flex-col h-[600px] w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200 font-sans">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex items-center justify-between text-white shadow-md z-10">
                <div className="flex items-center space-x-3">
                    <div className="relative">
                        <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(74,222,128,0.5)]"></div>
                    </div>
                    <div>
                        <span className="text-base font-bold tracking-wide">Live Negotiation</span>
                        <p className="text-xs text-blue-100 font-medium opacity-90">Order ID: #{bulkOrderId}</p>
                    </div>
                </div>
                <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                    <Clock className="w-4 h-4 text-blue-100" />
                </div>
            </div>

            {/* Messages Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50 relative"
                style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '24px 24px' }}
            >
                {loading ? (
                    <div className="flex justify-center items-center h-full">
                        <div className="flex flex-col items-center space-y-3">
                            <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-600 border-t-transparent"></div>
                            <span className="text-sm font-medium text-gray-500">Loading chat...</span>
                        </div>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="text-center text-gray-400 py-20 flex flex-col items-center">
                        <div className="bg-white p-6 rounded-full shadow-sm mb-4">
                            <Send className="w-8 h-8 text-blue-300 ml-1" />
                        </div>
                        <p className="text-gray-600 font-semibold mb-1">No messages yet</p>
                        <p className="text-xs text-gray-400">Start the negotiation by sending a message</p>
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isMe = msg.sender.id === user.id;
                        return (
                            <div
                                key={msg.id || index}
                                className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`flex flex-col max-w-[80%] ${isMe ? 'items-end' : 'items-start'}`}>
                                    <div className={`px-5 py-3 text-sm shadow-sm relative group transition-all duration-200 hover:shadow-md ${isMe
                                        ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm'
                                        : 'bg-white text-gray-800 border border-gray-100 rounded-2xl rounded-tl-sm'
                                        }`}>
                                        {msg.content}
                                    </div>
                                    <div className="flex items-center space-x-2 mt-1.5 px-1">
                                        <span className={`text-[10px] font-bold uppercase tracking-wider ${isMe ? 'text-blue-600' : 'text-gray-500'}`}>
                                            {isMe ? 'You' : msg.sender.username}
                                        </span>
                                        <span className="text-[10px] text-gray-300">•</span>
                                        <span className="text-[10px] text-gray-400 font-medium">
                                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
                <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-400 transition-all duration-300">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="flex-1 px-3 py-2 bg-transparent border-none text-sm text-gray-700 placeholder-gray-400 focus:ring-0 outline-none"
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md transform active:scale-95 flex items-center justify-center group"
                    >
                        <Send className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChatInterface;
