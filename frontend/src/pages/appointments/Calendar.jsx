import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import API from "../../services/api";
import Modal from "../../components/ui/Modal";

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState("month"); // month, week, day
  const [appointments, setAppointments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    duration: "60",
    type: "meeting",
    participants: "",
    location: "",
    color: "#3b82f6"
  });

  useEffect(() => {
    loadAppointments();
  }, [currentDate]);

  const loadAppointments = async () => {
    try {
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();
      const res = await API.get(`/appointments?month=${month}&year=${year}`);
      setAppointments(res.data);
    } catch (err) {
      console.error("❌ Rendez-vous load error:", err);
      // Afficher le message exact de l'API
      const message =
        err.response?.data?.error ||
        err.message ||
        "Erreur lors du chargement du rendez-vous";
      toast.error(message);
    }
  };

  // Navigation
  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const today = () => setCurrentDate(new Date());

  // Génération du calendrier
  const generateCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];
    const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1; // Lundi = 0

    // Jours vides du début
    for (let i = 0; i < adjustedFirstDay; i++) {
      days.push(null);
    }

    // Jours du mois
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const days = generateCalendar();
  const weekDays = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

  const monthName = currentDate.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

  const getAppointmentsForDay = (date) => {
    if (!date) return [];
    return appointments.filter(a =>
      new Date(a.date).toDateString() === date.toDateString()
    );
  };

  const handleDateClick = (date) => {
    if (!date) return;
    setSelectedDate(date);
    setSelectedAppointment(null);
    setForm({
      title: "",
      description: "",
      date: date.toISOString().split('T')[0],
      time: "09:00",
      duration: "60",
      type: "meeting",
      participants: "",
      location: "",
      color: "#3b82f6"
    });
    setShowModal(true);
  };

  const handleCreate = async () => {
    try {
      await API.post("/appointments", form);
      toast.success("Rendez-vous créé");
      setShowModal(false);
      loadAppointments();
    } catch (err) {
      toast.error("Erreur création");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce rendez-vous ?")) return;

    try {
      await API.delete(`/appointments/${id}`);
      toast.success("Rendez-vous supprimé");
      loadAppointments();
    } catch (err) {
      toast.error("Erreur suppression");
    }
  };

  const currentDayAppointments = selectedDate
    ? getAppointmentsForDay(selectedDate)
    : [];

  return (
    <div className="p-6 animate-fade-in">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">
            <i className="bi bi-calendar3 me-3 text-orange-500"></i>
            Calendrier
          </h1>
          <p className="text-gray-500 mt-1">
            {appointments.length} rendez-vous ce mois
          </p>
        </div>

        <button onClick={() => handleDateClick(new Date())} className="btn btn-primary">
          <i className="bi bi-plus-lg me-2"></i>
          Nouveau RDV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendrier */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm">
          {/* Navigation */}
          <div className="p-4 border-b flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={previousMonth} className="btn btn-outline-secondary btn-sm">
                <i className="bi bi-chevron-left"></i>
              </button>
              <h2 className="text-xl font-semibold capitalize">{monthName}</h2>
              <button onClick={nextMonth} className="btn btn-outline-secondary btn-sm">
                <i className="bi bi-chevron-right"></i>
              </button>
            </div>
            <div className="flex gap-2">
              <button onClick={today} className="btn btn-outline-primary btn-sm">Aujourd'hui</button>
              {["month", "week", "day"].map(v => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`btn btn-sm ${view === v ? "btn-primary" : "btn-outline-secondary"}`}
                >
                  {v === "month" ? "Mois" : v === "week" ? "Semaine" : "Jour"}
                </button>
              ))}
            </div>
          </div>

          {/* Grille */}
          <div className="p-4">
            {/* Jours de la semaine */}
            <div className="grid grid-cols-7 mb-2">
              {weekDays.map(day => (
                <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Jours */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((date, i) => {
                const isToday = date && date.toDateString() === new Date().toDateString();
                const dayAppointments = date ? getAppointmentsForDay(date) : [];
                const isSelected = date && selectedDate && date.toDateString() === selectedDate.toDateString();

                return (
                  <div
                    key={i}
                    onClick={() => handleDateClick(date)}
                    className={`
                      min-h-[80px] p-2 border rounded-lg cursor-pointer transition-all
                      ${!date ? "bg-gray-50 dark:bg-gray-900 border-transparent" : "hover:border-blue-300 hover:shadow-sm"}
                      ${isToday ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : ""}
                      ${isSelected ? "ring-2 ring-blue-500" : ""}
                    `}
                  >
                    {date && (
                      <>
                        <span className={`text-sm ${isToday ? "font-bold text-blue-600" : ""}`}>
                          {date.getDate()}
                        </span>
                        <div className="mt-1 space-y-1">
                          {dayAppointments.slice(0, 2).map(apt => (
                            <div
                              key={apt.id}
                              className="text-xs px-1 py-0.5 rounded truncate"
                              style={{ backgroundColor: apt.color + "20", color: apt.color }}
                            >
                              {apt.title}
                            </div>
                          ))}
                          {dayAppointments.length > 2 && (
                            <div className="text-xs text-gray-500">
                              +{dayAppointments.length - 2} autres
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Panel rendez-vous du jour */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">
            <i className="bi bi-list-check me-2 text-blue-500"></i>
            {selectedDate
              ? selectedDate.toLocaleDateString("fr-FR", { dateStyle: "full" })
              : "Sélectionnez une date"}
          </h3>

          {currentDayAppointments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <i className="bi bi-calendar-x text-4xl mb-2 block"></i>
              <p>Aucun rendez-vous</p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentDayAppointments.map(apt => (
                <div
                  key={apt.id}
                  className="p-3 rounded-xl border hover:shadow-sm transition-shadow"
                  style={{ borderLeftColor: apt.color, borderLeftWidth: "4px" }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{apt.title}</h4>
                    <button
                      onClick={() => handleDelete(apt.id)}
                      className="btn btn-sm btn-outline-danger"
                    >
                      <i className="bi bi-trash text-xs"></i>
                    </button>
                  </div>
                  <div className="space-y-1 text-sm text-gray-500">
                    <p><i className="bi bi-clock me-1"></i>{apt.time} ({apt.duration} min)</p>
                    {apt.location && <p><i className="bi bi-geo-alt me-1"></i>{apt.location}</p>}
                    {apt.participants && <p><i className="bi bi-people me-1"></i>{apt.participants}</p>}
                  </div>
                  <span className="badge bg-primary mt-2">{apt.type}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal
        show={showModal}
        onClose={() => setShowModal(false)}
        title={selectedAppointment ? "Modifier RDV" : "Nouveau rendez-vous"}
      >
        <div className="space-y-4">
          <div>
            <label className="form-label">Titre</label>
            <input
              type="text"
              className="form-control"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Date</label>
              <input
                type="date"
                className="form-control"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Heure</label>
              <input
                type="time"
                className="form-control"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Durée (min)</label>
              <select
                className="form-select"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
              >
                <option value="15">15 min</option>
                <option value="30">30 min</option>
                <option value="60">1 heure</option>
                <option value="120">2 heures</option>
              </select>
            </div>
            <div>
              <label className="form-label">Type</label>
              <select
                className="form-select"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="meeting">Réunion</option>
                <option value="call">Appel</option>
                <option value="task">Tâche</option>
                <option value="break">Pause</option>
              </select>
            </div>
          </div>
          <div>
            <label className="form-label">Lieu</label>
            <input
              type="text"
              className="form-control"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div>
            <label className="form-label">Participants</label>
            <input
              type="text"
              className="form-control"
              value={form.participants}
              onChange={(e) => setForm({ ...form, participants: e.target.value })}
              placeholder="Noms séparés par des virgules"
            />
          </div>
          <div>
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div>
            <label className="form-label">Couleur</label>
            <div className="flex gap-2">
              {["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"].map(color => (
                <button
                  key={color}
                  onClick={() => setForm({ ...form, color })}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${form.color === color ? "border-gray-800 scale-110" : "border-transparent"
                    }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={() => setShowModal(false)} className="btn btn-outline-secondary">
            Annuler
          </button>
          <button onClick={handleCreate} className="btn btn-primary">
            Créer le rendez-vous
          </button>
        </div>
      </Modal>
    </div>
  );
}