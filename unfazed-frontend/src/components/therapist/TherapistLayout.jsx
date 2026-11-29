import { Outlet } from "react-router-dom";
import TherapistSidebar from "./TherapistSidebar";
import "./TherapistLayout.css";

export default function TherapistLayout() {
  return (
    <div className="therapist-layout">
      <TherapistSidebar />

      <main className="therapist-layout-content">
        <Outlet />
      </main>
    </div>
  );
}
