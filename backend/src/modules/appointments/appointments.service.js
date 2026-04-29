import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import { v4 as uuidv4 } from "uuid";

const path = "src/database/appointments.json";

export const getAllAppointments = (query = {}) => {
  let data = readJSON(path);
  if (query.month && query.year) {
    const month = parseInt(query.month);
    const year = parseInt(query.year);
    data = data.filter(a => {
      const d = new Date(a.date);
      return d.getMonth() + 1 === month && d.getFullYear() === year;
    });
  }
  if (query.date) {
    data = data.filter(a => a.date === query.date);
  }
  return data;
};

export const createAppointment = (body) => {
  const appointments = readJSON(path);
  const newAppt = {
    id: uuidv4(),
    title: body.title,
    description: body.description || "",
    date: body.date,
    time: body.time || "09:00",
    duration: body.duration || 60,
    type: body.type || "meeting",
    participants: body.participants || "",
    location: body.location || "",
    color: body.color || "#3b82f6",
    createdAt: new Date().toISOString()
  };
  appointments.push(newAppt);
  writeJSON(path, appointments);
  return newAppt;
};

export const deleteAppointment = (id) => {
  let appointments = readJSON(path);
  const filtered = appointments.filter(a => a.id !== id);
  writeJSON(path, filtered);
  return { deleted: id };
};