import React, { useEffect, useState, useRef } from 'react';
import { Conversation, Message } from '../types';
import { api } from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { formatDate, formatPrice } from '../lib/utils';
import { Link } from 'react-router-dom';
import { 
  MessageSquare, 
  Send, 
  Building2, 
  User as UserIcon, 
  MapPin, 
  Phone, 
  ChevronLeft 
} from 'lucide-react';

export const ChatPage: React.FC = () => {
  const { user, openAuthModal } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMsg, setInputMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const fetchConversations = async () => {
      setLoading(true);
      try {
        const convs = await api.getConversations();
        setConversations(convs);
        if (convs.length > 0) {
          setActiveConv(convs[0]);
        }
      } catch (err) {
        console.error('Failed to fetch conversations:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [user]);

  useEffect(() => {
    if (!activeConv) return;
    const fetchMessages = async () => {
      try {
        const msgs = await api.getMessages(activeConv.id);
        setMessages(msgs);
      } catch (err) {
        console.error('Failed to fetch messages:', err);
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 4000); // Poll every 4s for new messages
    return () => clearInterval(interval);
  }, [activeConv]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Для работы с чатом требуется вход</h2>
        <button
          onClick={openAuthModal}
          className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl"
        >
          Войти по номеру
        </button>
      </div>
    );
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim() || !activeConv) return;

    const text = inputMsg;
    setInputMsg('');

    try {
      const newMsg = await api.sendMessage(activeConv.id, text);
      setMessages((prev) => [...prev, newMsg]);
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pt-6 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-3 h-[700px]">
          
          {/* Conversation List Sidebar */}
          <div className="border-r border-slate-100 flex flex-col bg-slate-50/50">
            <div className="p-4 border-b border-slate-100 font-black text-slate-900 text-lg flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              Сообщения
            </div>

            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-16 bg-slate-200 animate-pulse rounded-xl" />
                ))}
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                У вас пока нет активных диалогов.
              </div>
            ) : (
              <div className="overflow-y-auto flex-1 divide-y divide-slate-100">
                {conversations.map((conv) => {
                  const partner = conv.sellerId === user.id ? conv.buyer : conv.seller;
                  const isSelected = activeConv?.id === conv.id;

                  return (
                    <button
                      key={conv.id}
                      onClick={() => setActiveConv(conv)}
                      className={`w-full p-4 text-left flex items-start gap-3 transition-colors ${
                        isSelected ? 'bg-blue-50/80 border-l-4 border-blue-600' : 'hover:bg-white'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0">
                        {partner?.name?.[0] || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-0.5">
                          <span className="font-bold text-xs text-slate-900 truncate">
                            {partner?.name || 'Пользователь'}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {conv.lastMessageTime ? formatDate(conv.lastMessageTime) : ''}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 truncate font-medium">
                          {conv.listing?.title}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {conv.lastMessage}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Chat Thread */}
          <div className="md:col-span-2 flex flex-col bg-white">
            {activeConv ? (
              <>
                {/* Header listing pinned */}
                <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3 truncate">
                    <img
                      src={activeConv.listing?.photos?.[0]?.url || ''}
                      alt=""
                      className="w-12 h-10 rounded-lg object-cover border border-slate-200"
                    />
                    <div className="truncate">
                      <Link
                        to={`/listing/${activeConv.listingId}`}
                        className="font-bold text-xs text-slate-900 hover:text-blue-600 truncate block"
                      >
                        {activeConv.listing?.title}
                      </Link>
                      <div className="text-[11px] font-bold text-blue-600">
                        {formatPrice(activeConv.listing?.price || 0, activeConv.listing?.currency)}
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/listing/${activeConv.listingId}`}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 shrink-0"
                  >
                    Объявление
                  </Link>
                </div>

                {/* Messages body */}
                <div className="flex-1 p-4 overflow-y-auto space-y-3">
                  {messages.map((msg) => {
                    const isMe = msg.senderId === user.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-md p-3.5 rounded-2xl text-xs font-medium leading-relaxed ${
                            isMe
                              ? 'bg-blue-600 text-white rounded-br-none shadow-sm'
                              : 'bg-slate-100 text-slate-900 rounded-bl-none'
                          }`}
                        >
                          {msg.body}
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 px-1">
                          {formatDate(msg.createdAt)}
                        </span>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input form */}
                <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 flex gap-2">
                  <input
                    type="text"
                    value={inputMsg}
                    onChange={(e) => setInputMsg(e.target.value)}
                    placeholder="Напишите сообщение продавцу..."
                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:bg-white focus:border-blue-600"
                  />
                  <button
                    type="submit"
                    className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md shadow-blue-500/20 active:scale-95"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 space-y-2">
                <MessageSquare className="w-12 h-12 text-slate-300" />
                <p className="text-sm font-medium">Выберите диалог из списка слева</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
