import { useCallback, useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./Notes.css";

const initialForm = {
  clientId: "",
  noteType: "SOAP",
  subjective: "",
  objective: "",
  assessment: "",
  plan: "",
  generalNote: "",
  status: "draft",
  isConfidential: true,
};

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [clients, setClients] = useState([]);

  const [loading, setLoading] = useState(true);
  const [clientsLoading, setClientsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [editingNoteId, setEditingNoteId] = useState(null);

  // Fetch therapist notes
 const fetchNotes = useCallback(async () => {
  try {
    const response = await axiosInstance.get("/notes/therapist-notes");
    setNotes(response.data.notes || []);
    setError("");
  } catch (err) {
    setError(err.response?.data?.message || "Unable to load notes.");
  } finally {
    setLoading(false);
  }
}, []);


useEffect(() => {
  let cancelled = false;

  const loadInitialData = async () => {
    const [notesResult, clientsResult] = await Promise.allSettled([
      axiosInstance.get("/notes/therapist-notes"),
      axiosInstance.get("/therapists/my-clients"),
    ]);

    if (cancelled) return;

    if (notesResult.status === "fulfilled") {
      setNotes(notesResult.value.data.notes || []);
    } else {
      setError(
        notesResult.reason?.response?.data?.message ||
          "Unable to load notes."
      );
    }

    if (clientsResult.status === "fulfilled") {
      setClients(clientsResult.value.data.clients || []);
    } else {
      setError(
        clientsResult.reason?.response?.data?.message ||
          "Unable to load your clients."
      );
    }

    setLoading(false);
    setClientsLoading(false);
  };

  loadInitialData();

  return () => {
    cancelled = true;
  };
}, []);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Load an existing note into the form
  const handleEdit = (note) => {
    setEditingNoteId(note._id);

    setForm({
      clientId: note.client?._id || note.client || "",
      noteType: note.noteType || "SOAP",
      subjective: note.subjective || "",
      objective: note.objective || "",
      assessment: note.assessment || "",
      plan: note.plan || "",
      generalNote: note.generalNote || "",
      status: note.status || "draft",
      isConfidential: note.isConfidential !== false,
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Create a new note
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.clientId) {
      setError("Please select a client.");
      return;
    }

    if (form.noteType === "General" && !form.generalNote.trim()) {
      setError("Please enter the general note.");
      return;
    }

    if (
      form.noteType === "SOAP" &&
      !form.subjective.trim() &&
      !form.objective.trim() &&
      !form.assessment.trim() &&
      !form.plan.trim()
    ) {
      setError("Please enter at least one SOAP field.");
      return;
    }

    try {
      setSubmitting(true);
      if (editingNoteId) {
        await axiosInstance.put(`/notes/${editingNoteId}`, {
          ...form,
          isConfidential: form.isConfidential,
        });

        setSuccess("Session note updated successfully!");
      } else {
        await axiosInstance.post("/notes", {
          ...form,
          isConfidential: form.isConfidential,
        });

        setSuccess("Session note created successfully!");
      }

      setForm(initialForm);
      setEditingNoteId(null);
      setShowForm(false);

      await fetchNotes();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create session note.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="therapist-notes">
      <div className="notes-header">
        <div>
          <h1>Session Notes</h1>
          <p>Manage your client session notes.</p>
        </div>

        <div>
          <span className="notes-count">{notes.length} Notes</span>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setShowForm(!showForm);
              setError("");
              setSuccess("");
            }}
          >
            {showForm ? "Cancel" : "+ Create New Note"}
          </button>
        </div>
      </div>

      {error && (
        <p className="notes-error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="notes-success" role="status">
          {success}
        </p>
      )}

      {showForm && (
        <form className="note-form" onSubmit={handleSubmit}>
          <h2>{editingNoteId ? "Edit Session Note" : "Create Session Note"}</h2>

          <label htmlFor="clientId">Select Client</label>

          <select
            id="clientId"
            name="clientId"
            value={form.clientId}
            onChange={handleChange}
            required
            disabled={clientsLoading}
          >
            <option value="">
              {clientsLoading ? "Loading clients..." : "Choose a client"}
            </option>

            {clients.map((client) => (
              <option key={client._id} value={client._id}>
                {client.name} ({client.email})
              </option>
            ))}
          </select>

          {!clientsLoading && clients.length === 0 && (
            <p>No assigned clients available.</p>
          )}

          <label htmlFor="noteType">Note Type</label>

          <select
            id="noteType"
            name="noteType"
            value={form.noteType}
            onChange={handleChange}
          >
            <option value="SOAP">SOAP Note</option>
            <option value="General">General Note</option>
          </select>

          {form.noteType === "SOAP" ? (
            <>
              <label htmlFor="subjective">Subjective</label>
              <textarea
                id="subjective"
                name="subjective"
                value={form.subjective}
                onChange={handleChange}
                placeholder="Enter demo subjective information"
                rows="3"
              />

              <label htmlFor="objective">Objective</label>
              <textarea
                id="objective"
                name="objective"
                value={form.objective}
                onChange={handleChange}
                placeholder="Enter demo objective information"
                rows="3"
              />

              <label htmlFor="assessment">Assessment</label>
              <textarea
                id="assessment"
                name="assessment"
                value={form.assessment}
                onChange={handleChange}
                placeholder="Enter demo assessment"
                rows="3"
              />

              <label htmlFor="plan">Plan</label>
              <textarea
                id="plan"
                name="plan"
                value={form.plan}
                onChange={handleChange}
                placeholder="Enter demo plan"
                rows="3"
              />
            </>
          ) : (
            <>
              <label htmlFor="generalNote">General Note</label>
              <textarea
                id="generalNote"
                name="generalNote"
                value={form.generalNote}
                onChange={handleChange}
                placeholder="Enter your demo general note"
                rows="5"
              />
            </>
          )}

          <label htmlFor="status">Note Status</label>

          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="draft">Draft</option>
            <option value="completed">Completed</option>
          </select>

          <label htmlFor="isConfidential">Confidentiality</label>

          <select
            id="isConfidential"
            value={String(form.isConfidential)}
            onChange={(e) =>
              setForm((previous) => ({
                ...previous,
                isConfidential: e.target.value === "true",
              }))
            }
          >
            <option value="true">Confidential – Therapist only</option>
            <option value="false">Shared with Client</option>
          </select>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || clientsLoading || clients.length === 0}
          >
            {submitting
              ? "Saving..."
              : editingNoteId
                ? "Update Session Note"
                : "Save Session Note"}
          </button>
        </form>
      )}

      {loading ? (
        <p>Loading notes...</p>
      ) : notes.length === 0 ? (
        <div className="notes-empty">
          <h3>No Session Notes Yet</h3>
          <p>Notes created during your client sessions will appear here.</p>
        </div>
      ) : (
        <div className="notes-list">
          {notes.map((note) => (
            <div className="note-card" key={note._id}>
              <div className="note-card-header">
                <div>
                  <h3>{note.client?.name || "Unknown Client"}</h3>

                  <p>{note.client?.email || "Email unavailable"}</p>
                </div>

                <span className={`note-status ${note.status}`}>
                  {note.status}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleEdit(note)}
              >
                Edit Note
              </button>

              <div className="note-meta">
                <span>{note.noteType} Note</span>

                <span>
                  {note.isConfidential ? "Confidential" : "Shared with Client"}
                </span>
              </div>

              {note.noteType === "SOAP" ? (
                <div className="note-content">
                  <div>
                    <strong>Subjective</strong>
                    <p>{note.subjective || "Not provided"}</p>
                  </div>

                  <div>
                    <strong>Objective</strong>
                    <p>{note.objective || "Not provided"}</p>
                  </div>

                  <div>
                    <strong>Assessment</strong>
                    <p>{note.assessment || "Not provided"}</p>
                  </div>

                  <div>
                    <strong>Plan</strong>
                    <p>{note.plan || "Not provided"}</p>
                  </div>
                </div>
              ) : (
                <div className="note-content">
                  <strong>General Note</strong>
                  <p>{note.generalNote || "No content available"}</p>
                </div>
              )}

              <div className="note-date">
                Created:{" "}
                {note.createdAt
                  ? new Date(note.createdAt).toLocaleDateString("en-IN")
                  : "Date unavailable"}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
