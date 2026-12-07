import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import socket from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { Send, Image, Lock, X } from 'lucide-react';

const ROLE_LABEL = {
  customer: 'Pelanggan',
  owner: 'Toko',
  employee: 'Pegawai',
  admin: 'Admin',
};

export default function OrderChat({ orderId }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [isArchived, setIsArchived] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!orderId) return;

    api.get(`/chats/${orderId}/messages`).then((res) => {
      setMessages(res.data.messages || []);
      setIsArchived(Boolean(res.data.is_archived));
      scrollToBottom();
    });

    socket.emit('join_order_room', orderId);

    const handleNewMessage = (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
      scrollToBottom();
    };

    socket.on('new_message', handleNewMessage);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.emit('leave_order_room', orderId);
    };
  }, [orderId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if ((!inputText.trim() && !photoFile) || sending || isArchived) return;

    setSending(true);
    const formData = new FormData();
    if (inputText.trim()) formData.append('message_text', inputText);
    if (photoFile) formData.append('photo', photoFile);

    try {
      await api.post(`/chats/${orderId}/messages`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setInputText('');
      setPhotoFile(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengirim pesan');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#e3dfd6] shadow-sm overflow-hidden flex flex-col h-[500px]">
      {/* Header Chat */}
      <div className="bg-[#111315] text-white px-5 py-3.5 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-sm font-bold">Ruang Chat Pesanan</h3>
          <p className="text-[11px] text-[#9ea6ae] mt-0.5">
            Komunikasi langsung antara Pelanggan, Toko, dan Pegawai
          </p>
        </div>
        {isArchived ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/10 text-[#c9c6be] shrink-0">
            <Lock className="w-3 h-3" aria-hidden="true" /> Arsip
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#0e6b77]/30 text-[#5fc3ce] shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#5fc3ce]" />
            Aktif
          </span>
        )}
      </div>

      {/* Message List */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#f6f5f1]">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-[#5c656e] py-12 max-w-xs mx-auto leading-relaxed">
            Belum ada obrolan. Gunakan chat untuk koordinasi titik lokasi, patokan rumah, atau foto
            kondisi kendaraan.
          </p>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender_id === user?.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[11px] text-[#5c656e] mb-1 px-1 font-medium">
                  {msg.sender_name} · {ROLE_LABEL[msg.sender_role] || msg.sender_role}
                </span>
                <div
                  className={`max-w-[78%] rounded-2xl p-3 text-xs leading-relaxed ${
                    isMe
                      ? 'bg-[#0e6b77] text-white rounded-tr-sm'
                      : 'bg-white text-[#111315] border border-[#e3dfd6] rounded-tl-sm'
                  }`}
                >
                  {msg.photo_url && (
                    <img
                      src={msg.photo_url}
                      alt="Foto terkirim"
                      className="rounded-xl mb-2 max-h-48 object-cover cursor-pointer"
                      onClick={() => window.open(msg.photo_url, '_blank')}
                    />
                  )}
                  {msg.message_text && <p className="whitespace-pre-wrap">{msg.message_text}</p>}
                </div>
                <span className="text-[10px] text-[#7f8892] mt-1 px-1">
                  {new Date(msg.created_at).toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      {isArchived ? (
        <div className="p-3.5 bg-[#eceae3] text-center text-xs text-[#5c656e] font-medium border-t border-[#e3dfd6]">
          Chat telah diarsipkan dan tidak menerima pesan baru karena pesanan telah selesai.
        </div>
      ) : (
        <form
          onSubmit={handleSendMessage}
          className="p-3 border-t border-[#e3dfd6] bg-white space-y-2"
        >
          {photoFile && (
            <div className="flex items-center justify-between bg-[#e6f3f4] border border-[#b9dcdf] px-3 py-1.5 rounded-xl text-xs text-[#08434b]">
              <span className="inline-flex items-center gap-1.5 truncate max-w-[240px] font-medium">
                <Image className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {photoFile.name}
              </span>
              <button
                type="button"
                onClick={() => setPhotoFile(null)}
                aria-label="Hapus lampiran foto"
                className="text-red-700 hover:bg-red-50 rounded-lg p-1 ml-2"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <label
              title="Lampirkan foto"
              className="w-10 h-10 text-[#5c656e] hover:text-[#0e6b77] hover:bg-[#f6f5f1] cursor-pointer rounded-xl flex items-center justify-center shrink-0 transition"
            >
              <Image className="w-5 h-5" aria-hidden="true" />
              <span className="sr-only">Lampirkan foto</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              />
            </label>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Tulis pesan untuk koordinasi pesanan..."
              aria-label="Tulis pesan"
              className="flex-1 min-h-[42px] bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2 text-xs text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:border-[#0e6b77]"
            />

            <button
              type="submit"
              disabled={sending || (!inputText.trim() && !photoFile)}
              aria-label="Kirim pesan"
              className="btn-press w-10 h-10 bg-[#0e6b77] hover:bg-[#0a545e] text-white rounded-xl disabled:opacity-40 flex items-center justify-center shrink-0 transition"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
