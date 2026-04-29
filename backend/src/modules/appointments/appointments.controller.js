import * as service from "./appointments.service.js";

export const getAll = (req, res) => {
  try {
    const data = service.getAllAppointments(req.query);
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const create = (req, res) => {
  try {
    const appt = service.createAppointment(req.body);
    res.status(201).json(appt);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};



export const remove = (req, res) => {
  try {
    service.deleteAppointment(req.params.id);
    res.json({ message: "Rendez-vous supprimé" });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};