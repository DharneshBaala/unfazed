
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./Packages.css";

export default function TherapistPackages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    name: "",
    description: "",
    sessionsIncluded: "",
    price: "",
    validityDays: "",
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/packages/my-packages");

      setPackages(response.data.packages || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load packages."
      );
    } finally {
      setLoading(false);
    }
  };

 useEffect(() => {
  let cancelled = false;

  const loadPackages = async () => {
    try {
      const response = await axiosInstance.get("/packages/my-packages");

      if (!cancelled) {
        setPackages(response.data.packages || []);
        setError("");
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err.response?.data?.message || "Unable to load packages."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  loadPackages();

  return () => {
    cancelled = true;
  };
}, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.name.trim() ||
      !formData.sessionsIncluded ||
      !formData.price ||
      !formData.validityDays
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const payload = {
      ...formData,
      sessionsIncluded: Number(formData.sessionsIncluded),
      price: Number(formData.price),
      validityDays: Number(formData.validityDays),
    };

    try {
      setSaving(true);

      if (editingId) {
        await axiosInstance.put(`/packages/${editingId}`, payload);
        setSuccess("Package updated successfully.");
      } else {
        await axiosInstance.post("/packages", payload);
        setSuccess("Package created successfully.");
      }

      setFormData(initialForm);
      setEditingId(null);

      await fetchPackages();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save package."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (pkg) => {
    setEditingId(pkg._id);

    setFormData({
      name: pkg.name || "",
      description: pkg.description || "",
      sessionsIncluded: String(pkg.sessionsIncluded),
      price: String(pkg.price),
      validityDays: String(pkg.validityDays),
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
  };

  const handleToggleStatus = async (pkg) => {
    setError("");
    setSuccess("");

    try {
      await axiosInstance.patch(`/packages/${pkg._id}/status`, {
        isActive: !pkg.isActive,
      });

      setSuccess(
        pkg.isActive
          ? "Package deactivated successfully."
          : "Package activated successfully."
      );

      await fetchPackages();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update package status."
      );
    }
  };

  return (
    <div className="therapist-packages">
      <div className="packages-header">
        <h1>Packages</h1>
        <p>Create and manage your therapy session packages.</p>
      </div>

      <form className="package-form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Package" : "Create New Package"}</h2>

        {error && <div className="package-message error">{error}</div>}
        {success && (
          <div className="package-message success">{success}</div>
        )}

        <div className="package-form-grid">
          <div className="package-field">
            <label>Package Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Example: Starter Package"
              required
            />
          </div>

          <div className="package-field">
            <label>Sessions Included *</label>
            <input
              type="number"
              name="sessionsIncluded"
              value={formData.sessionsIncluded}
              onChange={handleChange}
              min="1"
              step="1"
              required
            />
          </div>

          <div className="package-field">
            <label>Price (INR) *</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className="package-field">
            <label>Validity (Days) *</label>
            <input
              type="number"
              name="validityDays"
              value={formData.validityDays}
              onChange={handleChange}
              min="1"
              step="1"
              required
            />
          </div>

          <div className="package-field full-width">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe what this package includes..."
              rows="4"
            />
          </div>
        </div>

        <div className="package-form-actions">
          <button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId
                ? "Update Package"
                : "Create Package"}
          </button>

          {editingId && (
            <button
              type="button"
              className="cancel-package-btn"
              onClick={handleCancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <section className="packages-list-section">
        <h2>Your Packages</h2>

        {loading ? (
          <p>Loading packages...</p>
        ) : packages.length === 0 ? (
          <p className="packages-empty">
            You haven't created any packages yet.
          </p>
        ) : (
          <div className="packages-grid">
            {packages.map((pkg) => (
              <article className="package-card" key={pkg._id}>
                <div className="package-card-top">
                  <h3>{pkg.name}</h3>

                  <span
                    className={
                      pkg.isActive
                        ? "package-status active"
                        : "package-status inactive"
                    }
                  >
                    {pkg.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <p className="package-description">
                  {pkg.description || "No description provided."}
                </p>

                <div className="package-details">
                  <p>
                    <strong>Sessions:</strong> {pkg.sessionsIncluded}
                  </p>
                  <p>
                    <strong>Price:</strong> ₹{pkg.price}
                  </p>
                  <p>
                    <strong>Validity:</strong> {pkg.validityDays} days
                  </p>
                </div>

                <div className="package-card-actions">
                  <button onClick={() => handleEdit(pkg)}>
                    Edit
                  </button>

                  <button
                    className="toggle-package-btn"
                    onClick={() => handleToggleStatus(pkg)}
                  >
                    {pkg.isActive ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
