
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./ApprovedTherapists.css";

export default function ApprovedTherapists() {
  const [therapists, setTherapists] = useState([]);
  const [inactiveTherapists, setInactiveTherapists] = useState([]);
  const [filter, setFilter] = useState("active");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState({});

  const fetchTherapists = async (isInitialLoad = false) => {
  try {
    if (!isInitialLoad) {
      setError("");
    }

    const [activeResponse, inactiveResponse] = await Promise.all([
      axiosInstance.get("/admin/therapists/approved"),
      axiosInstance.get("/admin/therapists/inactive"),
    ]);

    setTherapists(activeResponse.data.therapists || []);
    setInactiveTherapists(inactiveResponse.data.therapists || []);
  } catch (err) {
    setError(
      err.response?.data?.message ||
        "Unable to load therapists."
    );
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  const loadTherapists = async () => {
    await fetchTherapists(true);
  };

  loadTherapists();
}, []);

  const handleStatusChange = async (therapist, accountStatus) => {
    const action =
      accountStatus === "active" ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${therapist.name}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(therapist._id);
      setError("");

      await axiosInstance.put(
        `/admin/therapists/${therapist._id}/status`,
        { accountStatus }
      );

      await fetchTherapists();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${action} therapist.`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleFileChange = (therapistId, file) => {
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must be less than 2 MB.");
      return;
    }

    setError("");

    setSelectedFiles((previous) => ({
      ...previous,
      [therapistId]: file,
    }));
  };

  const handlePhotoUpload = async (therapistId) => {
    const file = selectedFiles[therapistId];

    if (!file) {
      setError("Please select a photo first.");
      return;
    }

    try {
      setUploadingId(therapistId);
      setError("");

      const formData = new FormData();
      formData.append("profileImage", file);

      await axiosInstance.post(
        `/admin/therapists/${therapistId}/profile-image`,
        formData
      );

      setSelectedFiles((previous) => {
        const updated = { ...previous };
        delete updated[therapistId];
        return updated;
      });

      await fetchTherapists();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to upload therapist photo."
      );
    } finally {
      setUploadingId(null);
    }
  };

  const displayedTherapists =
    filter === "active" ? therapists : inactiveTherapists;

  if (loading) {
    return (
      <div className="admin-loading">
        Loading therapists...
      </div>
    );
  }

  return (
    <div className="admin-approved-page">
      <div className="admin-page-header">
        <h1>Therapist Management</h1>
        <p>Manage active and inactive approved therapists.</p>
      </div>

      {error && (
        <div className="admin-dashboard-error">
          {error}
        </div>
      )}

      <div className="admin-therapist-filters">
        <button
          className={filter === "active" ? "active" : ""}
          onClick={() => setFilter("active")}
        >
          Active ({therapists.length})
        </button>

        <button
          className={filter === "inactive" ? "active" : ""}
          onClick={() => setFilter("inactive")}
        >
          Inactive ({inactiveTherapists.length})
        </button>
      </div>

      {displayedTherapists.length === 0 ? (
        <div className="admin-empty-state">
          <h3>
            No {filter === "active" ? "Active" : "Inactive"}{" "}
            Therapists
          </h3>
          <p>Therapists will appear here when available.</p>
        </div>
      ) : (
        <div className="admin-approved-list">
          {displayedTherapists.map((therapist) => (
            <div
              className="admin-approved-card"
              key={therapist._id}
            >
              <div className="admin-therapist-info">
                <div className="admin-therapist-photo">
                  {therapist.profileImage ? (
                    <img
                      src={therapist.profileImage}
                      alt={therapist.name}
                    />
                  ) : (
                    <span>
                      {therapist.name
                        ?.split(" ")
                        .map((word) => word[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </span>
                  )}
                </div>

                <h3>{therapist.name}</h3>
                <p>{therapist.email}</p>

                <p>
                  <strong>Qualification:</strong>{" "}
                  {therapist.qualification || "Not provided"}
                </p>

                <p>
                  <strong>Experience:</strong>{" "}
                  {therapist.experience ?? 0} years
                </p>

                <p>
                  <strong>Specialization:</strong>{" "}
                  {therapist.specialization?.length
                    ? therapist.specialization.join(", ")
                    : "Not provided"}
                </p>

                <div className="admin-photo-upload">
                  <label>
                    {therapist.profileImage
                      ? "Change Profile Photo"
                      : "Upload Profile Photo"}
                  </label>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) =>
                      handleFileChange(
                        therapist._id,
                        event.target.files?.[0]
                      )
                    }
                  />

                  {selectedFiles[therapist._id] && (
                    <button
                      type="button"
                      onClick={() =>
                        handlePhotoUpload(therapist._id)
                      }
                      disabled={uploadingId === therapist._id}
                    >
                      {uploadingId === therapist._id
                        ? "Uploading..."
                        : "Save Photo"}
                    </button>
                  )}
                </div>
              </div>

              <div className="admin-approved-actions">
                <span className="admin-approved-badge">
                  {filter === "active" ? "Active" : "Inactive"}
                </span>

                {filter === "active" ? (
                  <button
                    className="admin-remove-button"
                    onClick={() =>
                      handleStatusChange(therapist, "suspended")
                    }
                    disabled={updatingId === therapist._id}
                  >
                    {updatingId === therapist._id
                      ? "Updating..."
                      : "Deactivate"}
                  </button>
                ) : (
                  <button
                    className="admin-activate-button"
                    onClick={() =>
                      handleStatusChange(therapist, "active")
                    }
                    disabled={updatingId === therapist._id}
                  >
                    {updatingId === therapist._id
                      ? "Updating..."
                      : "Activate"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
