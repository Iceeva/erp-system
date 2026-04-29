import { readJSON, writeJSON } from "../../utils/fileHandler.js";

const path = "src/database/attendance.json";

export const checkIn = (employeeId) => {
  const data = readJSON(path);

  data.push({
    employeeId,
    checkIn: new Date(),
    checkOut: null
  });

  writeJSON(path, data);
};

export const checkOut = (employeeId) => {
  const data = readJSON(path);

  const record = data.find(
    r => r.employeeId === employeeId && !r.checkOut
  );

  if (record) record.checkOut = new Date();

  writeJSON(path, data);
};

export const getAttendance = () => readJSON(path);