import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <div className="bg-dark text-white vh-100 p-3" style={{ width: 250 }}>
      <h4>ERP SaaS</h4>

      <nav className="mt-4">
        <Link to="/" className="d-block text-white mb-2">📊 Dashboard</Link>
        <Link to="/documents" className="d-block text-white mb-2">📄 Documents</Link>
        <Link to="/invoices" className="d-block text-white mb-2">💰 Facturation</Link>
        <Link to="/rh" className="d-block text-white mb-2">👥 RH</Link>
        <Link to="/stock" className="d-block text-white mb-2">📦 Stock</Link>
        <Link to="/chat" className="d-block text-white mb-2">💬 Chat</Link>
        <Link to="/notifications" className="d-block text-white mb-2">🔔 Notifications</Link>
      </nav>
    </div>
  );
}