import { useEffect, useState } from "react";
import API from "../../services/api";

export default function Notifications() {
  const [data, setData] = useState([]);

  const load = async () => {
    const res = await API.get("/notifications");
    setData(res.data);
  };

  const markRead = async (id) => {
    await API.patch(`/notifications/${id}/read`);
    load();
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="container">
      <h2>🔔 Notifications</h2>

      {data.map(n => (
        <div key={n.id} className={`card p-2 mb-2 ${n.read ? "" : "bg-light"}`}>
          <h5>{n.title}</h5>
          <p>{n.message}</p>

          {!n.read && (
            <button onClick={() => markRead(n.id)}>
              Marquer comme lu
            </button>
          )}
        </div>
      ))}
    </div>
  );
}