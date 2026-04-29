import { createContext, useEffect, useState } from "react";
import socket from "../hooks/useSocket";
import { toast } from "react-toastify";

export const NotificationContext = createContext();

export default function NotificationProvider({ children, user }) {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) return;

    socket.emit("register", user.id);

    socket.on("notification", (notif) => {
      setNotifications((prev) => [notif, ...prev]);

      toast.info(`${notif.title} - ${notif.message}`);
    });

    return () => socket.off("notification");
  }, [user]);

  return (
    <NotificationContext.Provider value={{ notifications }}>
      {children}
    </NotificationContext.Provider>
  );
}