import * as service from "./attendance.service.js";

export const getAttendance = (req, res) => {
  try {
    const data = service.getAttendance();
    // Filtrer par date ou période si présent dans req.query
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const checkIn = (req, res) => {
  try {
    const { employeeId, timestamp } = req.body;
    service.checkIn(employeeId);
    res.json({ message: "Check-in enregistré" });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

export const checkOut = (req, res) => {
  try {
    const { employeeId, timestamp } = req.body;
    service.checkOut(employeeId);
    res.json({ message: "Check-out enregistré" });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};