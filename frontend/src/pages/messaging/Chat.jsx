// frontend/src/pages/messaging/Chat.jsx
import { useState, useEffect, useContext, useRef, useCallback } from "react";
import { AuthContext } from "../../context/AuthContext";
import socket from "../../hooks/useSocket";
import API from "../../services/api";
import { toast } from "react-toastify";

const GROUP_ID = "all";

export default function Chat() {
  const { user } = useContext(AuthContext);
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingMessage, setEditingMessage] = useState(null);
  const [typingUser, setTypingUser] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [conversations, setConversations] = useState([]);

  // Connexion WebSocket
  useEffect(() => {
    if (!user?.id) return;

    socket.emit("register", user.id);

    socket.on("receiveMessage", (msg) => {
      if (selectedContact) {
        if (
          msg.sender === selectedContact.id ||
          msg.receiver === selectedContact.id ||
          (selectedContact.id === GROUP_ID && msg.receiver === GROUP_ID)
        ) {
          setMessages(prev => [...prev, msg]);
        }
      }

      // Notification pour nouveaux messages
      if (msg.sender !== user.id && msg.receiver === user.id) {
        toast.info(`💬 Nouveau message de ${msg.senderName}`, { autoClose: 3000 });
      }

      // Mettre à jour les conversations
      loadConversations();
    });

    socket.on("messageSent", (msg) => {
      if (selectedContact) {
        if (
          msg.receiver === selectedContact.id ||
          (selectedContact.id === GROUP_ID && msg.receiver === GROUP_ID)
        ) {
          setMessages(prev => [...prev, msg]);
        }
      }
    });

    socket.on("messageEdited", (updatedMsg) => {
      setMessages(prev => prev.map(m => m.id === updatedMsg.id ? updatedMsg : m));
    });

    socket.on("messageDeleted", ({ messageId }) => {
      setMessages(prev => prev.map(m => m.id === messageId ? { ...m, deleted: true } : m));
    });

    socket.on("userOnline", (userId) => {
      setOnlineUsers(prev => [...new Set([...prev, userId])]);
    });

    socket.on("userOffline", (userId) => {
      setOnlineUsers(prev => prev.filter(id => id !== userId));
    });

    socket.on("userTyping", ({ userId, isTyping }) => {
      if (selectedContact?.id === userId) {
        setTypingUser(isTyping ? userId : null);
      }
    });

    socket.on("error", ({ message }) => {
      toast.error(message);
    });

    return () => {
      socket.off("receiveMessage");
      socket.off("messageSent");
      socket.off("messageEdited");
      socket.off("messageDeleted");
      socket.off("userOnline");
      socket.off("userOffline");
      socket.off("userTyping");
      socket.off("error");
    };
  }, [user?.id, selectedContact]);

  // Charger les contacts
  const loadContacts = useCallback(async () => {
    try {
      const res = await API.get("/users");
      // Filtrer l'utilisateur courant et ne garder que les actifs
      const allUsers = res.data.filter(u => u.id !== user.id && u.active !== false);
      setContacts(allUsers);
      setFilteredContacts(allUsers);

      console.log(`✅ ${allUsers.length} contacts chargés`);
    } catch (err) {
      console.error("❌ Erreur chargement contacts:", err.response?.status, err.response?.data);

      // Fallback : utiliser les données du localStorage si disponibles
      const cachedUsers = localStorage.getItem("cachedUsers");
      if (cachedUsers) {
        try {
          const users = JSON.parse(cachedUsers);
          const allUsers = users.filter(u => u.id !== user.id);
          setContacts(allUsers);
          setFilteredContacts(allUsers);
          console.log(`📦 ${allUsers.length} contacts chargés depuis le cache`);
          return;
        } catch (e) { }
      }

      // Si on a une erreur 403, c'est que la route est protégée
      if (err.response?.status === 403) {
        toast.error("Vous n'avez pas accès à la liste des utilisateurs. Contactez l'administrateur.");
      } else if (err.response?.status === 401) {
        toast.error("Session expirée. Veuillez vous reconnecter.");
      } else {
        toast.error("Impossible de charger les contacts");
      }
    }
  }, [user.id]);

  // Charger les conversations
  const loadConversations = async () => {
    try {
      const res = await API.get("/messages/conversations");
      setConversations(res.data);
    } catch (err) {
      // Silencieux
    }
  };

  useEffect(() => {
    loadContacts();
    loadConversations();
  }, [loadContacts]);

  // Filtrer les contacts
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredContacts(contacts);
    } else {
      const q = searchTerm.toLowerCase();
      setFilteredContacts(
        contacts.filter(c =>
          `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
          c.email?.toLowerCase().includes(q) ||
          c.position?.toLowerCase().includes(q)
        )
      );
    }
  }, [searchTerm, contacts]);

  // Charger les messages
  const loadMessages = useCallback(async () => {
    if (!selectedContact || !user?.id) return;
    setLoading(true);
    try {
      const res = await API.get(`/messages?user1=${user.id}&user2=${selectedContact.id}`);
      setMessages(res.data || []);
    } catch (err) {
      toast.error("Erreur chargement messages");
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [selectedContact, user?.id]);

  useEffect(() => {
    if (selectedContact) {
      loadMessages();
      setTypingUser(null);
    }
  }, [selectedContact, loadMessages]);

  // Filet de sécurité compatible Vercel : si le WebSocket est indisponible
  // (fonctions serverless, pas de connexion persistante), on recharge les
  // messages et conversations à intervalle régulier.
  useEffect(() => {
    const interval = setInterval(() => {
      if (socket?.connected) return;
      if (selectedContact) loadMessages();
      loadConversations();
    }, 8000);
    return () => clearInterval(interval);
  }, [selectedContact, loadMessages]);

  // Scroll automatique
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Envoyer un message
  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;

    const msg = {
      sender: user.id,
      senderName: `${user.firstName} ${user.lastName}`,
      receiver: selectedContact.id === GROUP_ID ? GROUP_ID : selectedContact.id,
      content: newMessage.trim(),
      type: "text",
      timestamp: new Date().toISOString()
    };

    // Vérifier que socket est connecté
    if (!socket.connected) {
      toast.error("Connexion perdue. Reconnexion...");
      socket.connect();
      return;
    }

    // Envoyer via WebSocket
    socket.emit("sendMessage", msg);

    // Ajouter localement pour feedback immédiat
    const localMsg = {
      ...msg,
      id: `local-${Date.now()}`,
      readBy: [user.id]
    };
    setMessages(prev => [...prev, localMsg]);

    // Vider l'input
    setNewMessage("");
    setIsTyping(false);
  };

  // Envoyer une image
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !selectedContact) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("receiver", selectedContact.id === GROUP_ID ? GROUP_ID : selectedContact.id);

    try {
      toast.info("📤 Envoi du fichier...");
      await API.post("/messages/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      toast.success("✅ Fichier envoyé");
      loadMessages();
    } catch (err) {
      toast.error("Erreur envoi fichier");
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Modifier un message
  const handleEditMessage = async (messageId, content) => {
    if (!content.trim()) return;

    socket.emit("editMessage", {
      messageId,
      userId: user.id,
      content: content.trim()
    });

    setEditingMessage(null);
  };

  // Supprimer un message
  const handleDeleteMessage = (messageId) => {
    if (!window.confirm("Supprimer ce message ?")) return;

    socket.emit("deleteMessage", {
      messageId,
      userId: user.id
    });
  };

  // Indicateur de frappe
  const handleTyping = (value) => {
    setNewMessage(value);

    if (!isTyping && selectedContact) {
      setIsTyping(true);
      socket.emit("typing", {
        receiverId: selectedContact.id === GROUP_ID ? GROUP_ID : selectedContact.id,
        isTyping: true
      });
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      if (selectedContact) {
        socket.emit("typing", {
          receiverId: selectedContact.id === GROUP_ID ? GROUP_ID : selectedContact.id,
          isTyping: false
        });
      }
    }, 2000);
  };

  // Utilitaires
  const isOnline = (userId) => onlineUsers.includes(userId);

  const getInitials = (u) => {
    return `${u.firstName?.[0] || ""}${u.lastName?.[0] || ""}`.toUpperCase();
  };

  const getAvatarColor = (name) => {
    const colors = [
      "from-blue-500 to-cyan-500",
      "from-purple-500 to-pink-500",
      "from-green-500 to-emerald-500",
      "from-orange-500 to-red-500",
      "from-indigo-500 to-purple-500"
    ];
    let hash = 0;
    for (let i = 0; i < (name || "A").length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const groupContact = {
    id: GROUP_ID,
    firstName: "Groupe",
    lastName: "",
    role: "Groupe",
    position: "Conversation de groupe",
    isGroup: true
  };

  const combinedContacts = [groupContact, ...filteredContacts];

  return (
    <div className="h-[calc(100vh-64px)] flex animate-fade-in">
      {/* ============ LISTE DES CONTACTS ============ */}
      <div className="w-80 bg-white dark:bg-gray-800 border-r dark:border-gray-700 flex flex-col">
        <div className="p-4 border-b dark:border-gray-700">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <i className="bi bi-chat-dots-fill text-blue-500"></i>
            Messages
          </h2>
          <div className="relative mt-3">
            <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
            <input
              type="text"
              className="form-control pl-10"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {combinedContacts.map((contact) => (
            <div
              key={contact.id}
              onClick={() => setSelectedContact(contact)}
              className={`p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-3 ${selectedContact?.id === contact.id
                ? "bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500"
                : "border-l-4 border-transparent"
                }`}
            >
              <div className="relative flex-shrink-0">
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold bg-gradient-to-br ${contact.isGroup
                    ? "from-green-500 to-emerald-600"
                    : getAvatarColor(contact.firstName + contact.lastName)
                    }`}
                >
                  {contact.isGroup ? (
                    <i className="bi bi-people-fill text-lg"></i>
                  ) : (
                    getInitials(contact)
                  )}
                </div>
                {!contact.isGroup && isOnline(contact.id) && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-medium truncate">
                    {contact.isGroup ? "🌟 Groupe" : `${contact.firstName} ${contact.lastName}`}
                  </p>
                  {!contact.isGroup && isOnline(contact.id) && (
                    <span className="text-[10px] text-green-500 font-medium ml-2">En ligne</span>
                  )}
                </div>
                <p className="text-xs text-gray-500 truncate">
                  {contact.isGroup ? "Tous les membres" : contact.position || contact.email}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ============ ZONE DE CHAT ============ */}
      <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900">
        {selectedContact ? (
          <>
            {/* En-tête */}
            <div className="p-4 bg-white dark:bg-gray-800 border-b dark:border-gray-700 flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold bg-gradient-to-br ${selectedContact.isGroup
                  ? "from-green-500 to-emerald-600"
                  : getAvatarColor(selectedContact.firstName + selectedContact.lastName)
                  }`}
              >
                {selectedContact.isGroup ? (
                  <i className="bi bi-people-fill"></i>
                ) : (
                  getInitials(selectedContact)
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">
                  {selectedContact.isGroup
                    ? "🌟 Groupe"
                    : `${selectedContact.firstName} ${selectedContact.lastName}`}
                </h3>
                <p className="text-xs text-gray-500">
                  {selectedContact.isGroup
                    ? `${onlineUsers.length} membre(s) en ligne`
                    : isOnline(selectedContact.id)
                      ? "En ligne"
                      : "Hors ligne"}
                  {typingUser && typingUser === selectedContact.id && (
                    <span className="text-blue-500 ml-2">est en train d'écrire...</span>
                  )}
                </p>
              </div>
              <button
                onClick={loadMessages}
                className="btn btn-sm btn-outline-secondary"
                title="Actualiser"
              >
                <i className="bi bi-arrow-clockwise"></i>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6">
              {loading ? (
                <div className="flex justify-center items-center h-full">
                  <div className="loader"></div>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <i className="bi bi-chat-square-dots text-6xl mb-4"></i>
                  <p className="text-lg font-medium">Aucun message</p>
                  <p className="text-sm">Envoyez le premier message !</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg, i) => {
                    if (msg.deleted) {
                      return (
                        <div key={i} className="flex justify-center">
                          <span className="text-xs text-gray-400 italic bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                            Message supprimé
                          </span>
                        </div>
                      );
                    }

                    const isMine = msg.sender === user.id;
                    const showAvatar = !isMine && (i === 0 || messages[i - 1]?.sender !== msg.sender);

                    return (
                      <div key={i} className={`flex items-end gap-2 ${isMine ? "justify-end" : "justify-start"}`}>
                        {!isMine && showAvatar && (
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold bg-gradient-to-br ${getAvatarColor(msg.senderName)} flex-shrink-0`}>
                            {msg.senderName?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                          </div>
                        )}
                        {!isMine && !showAvatar && <div className="w-8 flex-shrink-0"></div>}

                        <div className={`max-w-[70%] ${isMine ? "order-1" : ""}`}>
                          {showAvatar && (
                            <p className="text-xs text-gray-500 mb-1 ml-1">{msg.senderName}</p>
                          )}

                          {/* Message */}
                          <div className="group relative">
                            <div
                              className={`rounded-2xl px-4 py-3 ${isMine
                                ? "bg-blue-500 text-white rounded-br-md"
                                : "bg-white dark:bg-gray-800 shadow-sm rounded-bl-md"
                                }`}
                            >
                              {/* Contenu selon type */}
                              {msg.type === "image" && msg.fileUrl ? (
                                <div>
                                  <img
                                    src={msg.fileUrl}
                                    alt={msg.fileName || "Image"}
                                    className="max-w-[300px] max-h-[300px] rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                                    onClick={() => window.open(msg.fileUrl, "_blank")}
                                  />
                                  {msg.content && <p className="mt-2">{msg.content}</p>}
                                </div>
                              ) : msg.type === "file" && msg.fileUrl ? (
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                    <i className="bi bi-file-earmark text-xl"></i>
                                  </div>
                                  <div>
                                    <p className="font-medium text-sm">{msg.fileName}</p>
                                    <p className="text-xs opacity-70">
                                      {(msg.fileSize / 1024).toFixed(1)} KB
                                    </p>
                                  </div>
                                  <a
                                    href={msg.fileUrl}
                                    download={msg.fileName}
                                    className="ml-2 hover:scale-110 transition-transform"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <i className="bi bi-download"></i>
                                  </a>
                                </div>
                              ) : (
                                <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                              )}
                            </div>

                            {/* Options au survol */}
                            {isMine && (
                              <div className="absolute top-0 right-full mr-2 hidden group-hover:flex gap-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-1">
                                <button
                                  onClick={() => setEditingMessage({ id: msg.id, content: msg.content })}
                                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                                  title="Modifier"
                                >
                                  <i className="bi bi-pencil text-xs"></i>
                                </button>
                                <button
                                  onClick={() => handleDeleteMessage(msg.id)}
                                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                                  title="Supprimer"
                                >
                                  <i className="bi bi-trash text-xs text-red-500"></i>
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Heure + statut */}
                          <div className={`flex items-center gap-2 text-[10px] text-gray-400 mt-1 ${isMine ? "justify-end" : ""}`}>
                            {formatTime(msg.timestamp)}
                            {msg.edited && <span className="italic">(modifié)</span>}
                            {isMine && <i className="bi bi-check2 text-blue-500"></i>}
                          </div>

                          {/* Mode édition */}
                          {editingMessage?.id === msg.id && (
                            <div className="mt-2 flex gap-2">
                              <input
                                type="text"
                                className="form-control form-control-sm flex-1"
                                value={editingMessage.content}
                                onChange={(e) => setEditingMessage({ ...editingMessage, content: e.target.value })}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handleEditMessage(msg.id, editingMessage.content);
                                  if (e.key === "Escape") setEditingMessage(null);
                                }}
                                autoFocus
                              />
                              <button
                                onClick={() => handleEditMessage(msg.id, editingMessage.content)}
                                className="btn btn-sm btn-primary"
                              >
                                <i className="bi bi-check-lg"></i>
                              </button>
                              <button
                                onClick={() => setEditingMessage(null)}
                                className="btn btn-sm btn-outline-secondary"
                              >
                                <i className="bi bi-x-lg"></i>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 bg-white dark:bg-gray-800 border-t dark:border-gray-700">
              <form onSubmit={handleSendMessage} className="flex items-end gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn btn-outline-secondary"
                  title="Envoyer une image ou un fichier"
                >
                  <i className="bi bi-paperclip text-lg"></i>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <textarea
                  className="form-control flex-1 resize-none"
                  rows="1"
                  placeholder={
                    selectedContact.isGroup
                      ? "Écrivez au groupe..."
                      : "Écrivez votre message..."
                  }
                  value={newMessage}
                  onChange={(e) => handleTyping(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  style={{ minHeight: "42px", maxHeight: "120px" }}
                />

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!newMessage.trim()}
                  title="Envoyer"
                >
                  <i className="bi bi-send-fill text-lg"></i>
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
              <i className="bi bi-chat-square-dots text-5xl text-white"></i>
            </div>
            <h3 className="text-2xl font-bold text-gray-600 dark:text-gray-300 mb-2">
              Messagerie interne
            </h3>
            <p className="text-gray-500 text-center max-w-sm">
              Sélectionnez un contact à gauche pour commencer à discuter,
              ou choisissez le <strong>Groupe</strong> pour parler à tout le monde
            </p>
            <div className="mt-6 flex gap-3">
              <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-sm text-gray-500">{onlineUsers.length} utilisateur(s) en ligne</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}