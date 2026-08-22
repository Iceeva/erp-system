// backend/src/modules/messaging/messaging.service.js
import prisma from "../../config/db.js";

// Le frontend historique attend `sender` / `receiver` (au lieu de senderId/
// receiverId). On mappe ici pour rester compatible sans réécrire les pages.
const toClientShape = (m) => ({
  ...m,
  sender: m.senderId,
  receiver: m.isBroadcast ? "all" : m.receiverId,
});

export const getMessages = async (user1, user2) => {
  let rows;
  if (user2 === "all") {
    rows = await prisma.message.findMany({
      where: { isBroadcast: true, deleted: false },
      orderBy: { timestamp: "asc" },
    });
  } else {
    rows = await prisma.message.findMany({
      where: {
        deleted: false,
        OR: [
          { senderId: user1, receiverId: user2 },
          { senderId: user2, receiverId: user1 },
        ],
      },
      orderBy: { timestamp: "asc" },
    });
  }
  return rows.map(toClientShape);
};

// Liste des conversations d'un utilisateur : dernier message par contact
export const getUserConversations = async (userId) => {
  const messages = await prisma.message.findMany({
    where: {
      deleted: false,
      OR: [{ senderId: userId }, { receiverId: userId }, { isBroadcast: true }],
    },
    orderBy: { timestamp: "desc" },
  });

  const byContact = new Map();
  for (const m of messages) {
    const contactId = m.isBroadcast ? "all" : m.senderId === userId ? m.receiverId : m.senderId;
    if (!byContact.has(contactId)) {
      byContact.set(contactId, {
        contactId,
        lastMessage: toClientShape(m),
        unread: 0,
      });
    }
    const entry = byContact.get(contactId);
    if (m.receiverId === userId || (m.isBroadcast && m.senderId !== userId)) {
      if (!m.readBy.includes(userId)) entry.unread += 1;
    }
  }

  return Array.from(byContact.values());
};

export const saveMessage = async (data) => {
  const isBroadcast = data.receiver === "all";
  const created = await prisma.message.create({
    data: {
      senderId: data.sender,
      senderName: data.senderName || "Utilisateur",
      receiverId: isBroadcast ? null : data.receiver,
      isBroadcast,
      content: data.content || "",
      type: data.type || "text",
      fileUrl: data.fileUrl || null,
      fileName: data.fileName || null,
      fileSize: data.fileSize || null,
      readBy: [data.sender],
    },
  });
  return toClientShape(created);
};

export const markAsRead = async (messageIds, userId) => {
  if (!Array.isArray(messageIds) || messageIds.length === 0) return;
  const messages = await prisma.message.findMany({ where: { id: { in: messageIds } } });
  await Promise.all(
    messages
      .filter((m) => !m.readBy.includes(userId))
      .map((m) =>
        prisma.message.update({
          where: { id: m.id },
          data: { readBy: { push: userId } },
        })
      )
  );
};

export const updateMessage = async (messageId, userId, content) => {
  const message = await prisma.message.findUnique({ where: { id: messageId } });
  if (!message) throw new Error("Message non trouvé");
  if (message.senderId !== userId) throw new Error("Non autorisé");

  const updated = await prisma.message.update({
    where: { id: messageId },
    data: { content, edited: true, editedAt: new Date() },
  });
  return toClientShape(updated);
};

export const deleteMessage = async (messageId, userId) => {
  const message = await prisma.message.findUnique({ where: { id: messageId } });
  if (!message) throw new Error("Message non trouvé");
  if (message.senderId !== userId) throw new Error("Non autorisé");

  const updated = await prisma.message.update({
    where: { id: messageId },
    data: { deleted: true, deletedAt: new Date() },
  });
  return toClientShape(updated);
};
