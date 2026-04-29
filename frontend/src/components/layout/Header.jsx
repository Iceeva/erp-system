import { useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext";

export default function Header() {
  const { toggleTheme } = useContext(ThemeContext);

  return (
    <div className="d-flex justify-content-between p-3 shadow-sm">
      <h5>Dashboard</h5>
      <button onClick={toggleTheme} className="btn btn-dark">
        🌙 Toggle Theme
      </button>
    </div>
  );
}