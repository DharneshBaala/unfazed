
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./AdminClients.css";

export default function AdminClients() {
  const [clients, setClients] = useState([]);
  const [therapists, setTherapists] = useState([]);
  const [selectedTherapists, setSelectedTherapists] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingClient, setUpdatingClient] = useState("");
  const [assigningClient, setAssigningClient] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clientsResponse, therapistsResponse] =
          await Promise.all([
            axiosInstance.get("/admin/clients"),
            axiosInstance.get("/admin/therapists/approved"),
          ]);

        const fetchedClients = clientsResponse.data.clients || [];
        const fetchedTherapists =
          therapistsResponse.data.therapists || [];

        setClients(fetchedClients);
        setTherapists(fetchedTherapists);

        const initialSelections = {};

        fetchedClients.forEach((client) => {
          initialSelections[client._id] =
            client.therapist?._id || "";
        });

        setSelectedTherapists(initialSelections);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load clients and therapists."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleStatusChange = async (clientId, accountStatus) => {
    try {
      setUpdatingClient(clientId);
      setError("");
      setSuccess("");

      const response = await axiosInstance.put(
        `/admin/clients/${clientId}/status`,
        { accountStatus }
      );

      setClients((prevClients) =>
        prevClients.map((client) =>
          client._id === clientId
            ? {
                ...client,
                accountStatus: response.data.client.accountStatus,
              }
            : client
        )
      );

      setSuccess("Client status updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update client status."
      );
    } finally {
      setUpdatingClient("");
    }
  };

  const handleAssignTherapist = async (clientId) => {
    const therapistId = selectedTherapists[clientId];

    if (!therapistId) {
      setError("Please select a therapist first.");
      return;
    }

    try {
      setAssigningClient(clientId);
      setError("");
      setSuccess("");

      const response = await axiosInstance.put(
        `/admin/clients/${clientId}/assign-therapist`,
        { therapistId }
      );

      const updatedClient = response.data.client;

      setClients((prevClients) =>
        prevClients.map((client) =>
          client._id === clientId
            ? {
                ...client,
                therapist: updatedClient.therapist,
              }
            : client
        )
      );

      setSelectedTherapists((prev) => ({
        ...prev,
        [clientId]: updatedClient.therapist?._id || "",
      }));

      setSuccess(
        response.data.message || "Therapist assigned successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to assign therapist."
      );
    } finally {
      setAssigningClient("");
    }
  };

  const filteredClients = clients.filter((client) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      client.name?.toLowerCase().includes(searchValue) ||
      client.email?.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "all" ||
      client.accountStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <div className="admin-loading">Loading clients...</div>;
  }

  return (
    <div className="admin-clients-page">
      <div className="admin-page-header">
        <h1>Clients</h1>
        <p>View and manage registered client information.</p>
      </div>

      {error && (
        <div className="admin-dashboard-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-client-success" role="status">
          {success}
        </div>
      )}

      <div className="admin-client-filters">
        <input
          type="text"
          placeholder="Search by client name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {filteredClients.length === 0 && (
        <div className="admin-empty-state">
          <h3>No Clients Found</h3>
          <p>Try changing your search or status filter.</p>
        </div>
      )}

      {filteredClients.length > 0 && (
        <div className="admin-clients-table-wrapper">
          <table className="admin-clients-table">
            <thead>
              <tr>
                <th>Client Name</th>
                <th>Email</th>
                <th>Assigned Therapist</th>
                <th>Status</th>
                <th>Registered Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredClients.map((client) => (
                <tr key={client._id}>
                  <td>{client.name}</td>

                  <td>{client.email}</td>

                  <td>
                    <div className="admin-therapist-assignment">
                      <span className="assigned-therapist-name">
                        Current:{" "}
                        {client.therapist?.name || "Not assigned"}
                      </span>

                      <select
                        value={selectedTherapists[client._id] || ""}
                        onChange={(e) => {
                          setSelectedTherapists((prev) => ({
                            ...prev,
                            [client._id]: e.target.value,
                          }));
                        }}
                        disabled={assigningClient === client._id}
                      >
                        <option value="">
                          Select Therapist
                        </option>

                        {therapists.map((therapist) => (
                          <option
                            key={therapist._id}
                            value={therapist._id}
                          >
                            {therapist.name}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className="admin-client-action-button approve-button"
                        disabled={
                          !selectedTherapists[client._id] ||
                          assigningClient === client._id ||
                          selectedTherapists[client._id] ===
                            client.therapist?._id
                        }
                        onClick={() =>
                          handleAssignTherapist(client._id)
                        }
                      >
                        {assigningClient === client._id
                          ? "Assigning..."
                          : client.therapist
                            ? "Change Therapist"
                            : "Assign Therapist"}
                      </button>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`admin-client-status ${client.accountStatus}`}
                    >
                      {client.accountStatus}
                    </span>
                  </td>

                  <td>
                    {client.createdAt
                      ? new Date(
                          client.createdAt
                        ).toLocaleDateString()
                      : "N/A"}
                  </td>

                  <td>
                    {client.accountStatus === "pending" && (
                      <button
                        type="button"
                        className="admin-client-action-button approve-button"
                        disabled={updatingClient === client._id}
                        onClick={() =>
                          handleStatusChange(
                            client._id,
                            "active"
                          )
                        }
                      >
                        {updatingClient === client._id
                          ? "Updating..."
                          : "Approve"}
                      </button>
                    )}

                    {client.accountStatus === "active" && (
                      <button
                        type="button"
                        className="admin-client-action-button deactivate-button"
                        disabled={updatingClient === client._id}
                        onClick={() =>
                          handleStatusChange(
                            client._id,
                            "inactive"
                          )
                        }
                      >
                        {updatingClient === client._id
                          ? "Updating..."
                          : "Deactivate"}
                      </button>
                    )}

                    {client.accountStatus === "inactive" && (
                      <button
                        type="button"
                        className="admin-client-action-button activate-button"
                        disabled={updatingClient === client._id}
                        onClick={() =>
                          handleStatusChange(
                            client._id,
                            "active"
                          )
                        }
                      >
                        {updatingClient === client._id
                          ? "Updating..."
                          : "Activate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
