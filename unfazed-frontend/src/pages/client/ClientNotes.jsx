import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./ClientNotes.css";

export default function ClientNotes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const response = await axiosInstance.get("/notes/my-notes");
        setNotes(response.data.notes || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load notes."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <section className="client-content">
      <div className="client-welcome">
        <p>YOUR SESSION RECORDS</p>
        <h1>My Notes</h1>
        <p>View the session notes your therapist has shared with you.</p>
      </div>

      <div className="client-notes-container">
        {loading && <p>Loading notes...</p>}

        {!loading && error && (
          <p className="client-notes-error">{error}</p>
        )}

        {!loading && !error && notes.length === 0 && (
          <div className="client-notes-empty">
            <h3>No shared notes yet</h3>
            <p>
              Notes shared by your therapist will appear here.
            </p>
          </div>
        )}

        {!loading &&
          !error &&
          notes.map((note) => (
            <article className="client-note-card" key={note._id}>
              <div className="client-note-header">
                <div>
                  <span>{note.noteType} NOTE</span>
                  <h3>Session Note</h3>
                </div>

                <time>{formatDate(note.createdAt)}</time>
              </div>

              {note.noteType === "SOAP" ? (
                <div className="client-note-sections">
                  {[
                    ["Subjective", note.subjective],
                    ["Objective", note.objective],
                    ["Assessment", note.assessment],
                    ["Plan", note.plan],
                  ].map(([heading, content]) =>
                    content ? (
                      <div key={heading}>
                        <h4>{heading}</h4>
                        <p>{content}</p>
                      </div>
                    ) : null
                  )}
                </div>
              ) : (
                <div className="client-note-sections">
                  <h4>General Note</h4>
                  <p>{note.generalNote}</p>
                </div>
              )}
            </article>
          ))}
      </div>
    </section>
  );
}
