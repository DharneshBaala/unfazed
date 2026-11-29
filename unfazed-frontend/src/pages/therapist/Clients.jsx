
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./Clients.css";

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClients = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosInstance.get(
          "/therapists/my-clients"
        );

        setClients(response.data.clients);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load clients."
        );
      } finally {
        setLoading(false);
      }
    };

    
    fetchClients();
  }, []);

  return (
    <div className="therapist-clients">
      <div className="clients-header">
        <div>
          <h1>My Clients</h1>
          <p>View and manage your registered clients.</p>
        </div>

        <span className="clients-count">
          {clients.length} Clients
        </span>
      </div>

      {error && <p className="clients-error">{error}</p>}

      {loading ? (
        <p>Loading clients...</p>
      ) : clients.length === 0 ? (
        <div className="clients-empty">
          <h2>No Clients Yet</h2>
          <p>Your registered clients will appear here.</p>
        </div>
      ) : (
        <div className="clients-grid">
          {clients.map((client) => (
            <div className="client-card" key={client._id}>
              <div className="client-card-header">
                <div className="client-avatar">
                  {client.name?.charAt(0).toUpperCase()}
                </div>

                <span
                  className={`client-status ${client.accountStatus}`}
                >
                  {client.accountStatus}
                </span>
              </div>

              <h2>{client.name}</h2>

              <p>{client.email}</p>

              <div className="client-details">
                <span>Phone</span>
                <strong>{client.phone || "Not provided"}</strong>
              </div>

              <div className="client-details">
                <span>Account Created</span>
                <strong>
                  {new Date(client.createdAt).toLocaleDateString(
                    "en-IN"
                  )}
                </strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
