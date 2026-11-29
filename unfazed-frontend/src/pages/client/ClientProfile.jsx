import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./ClientProfile.css";

export default function ClientProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    profileImage: "",
    accountStatus: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axiosInstance.get(
          "/clients/my-profile"
        );

        const client = response.data.client;

        setProfile({
          name: client.name || "",
          email: client.email || "",
          phone: client.phone || "",
          dateOfBirth: client.dateOfBirth
            ? client.dateOfBirth.slice(0, 10)
            : "",
          profileImage: client.profileImage || "",
          accountStatus: client.accountStatus || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await axiosInstance.put(
        "/clients/my-profile",
        {
          name: profile.name,
          phone: profile.phone,
          dateOfBirth: profile.dateOfBirth,
        }
      );

      const client = response.data.client;

      setProfile((previous) => ({
        ...previous,
        name: client.name || "",
        phone: client.phone || "",
        dateOfBirth: client.dateOfBirth
          ? client.dateOfBirth.slice(0, 10)
          : "",
      }));

      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="client-content">
        <p>Loading your profile...</p>
      </section>
    );
  }

  return (
    <section className="client-content">
      <div className="client-welcome">
        <p>YOUR ACCOUNT</p>
        <h1>My Profile</h1>
        <p>View and manage your personal information.</p>
      </div>

      <div className="client-profile-container">
        <div className="client-profile-header">
          <div className="client-profile-avatar">
            {profile.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2>{profile.name}</h2>
            <p>{profile.email}</p>
            <span>{profile.accountStatus}</span>
          </div>
        </div>

        <form
          className="client-profile-form"
          onSubmit={handleSubmit}
        >
          <h3>Personal Information</h3>

          <div className="client-profile-grid">
            <div className="client-profile-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="client-profile-field">
              <label>Email Address</label>
              <input
                type="email"
                value={profile.email}
                disabled
              />
            </div>

            <div className="client-profile-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>

            <div className="client-profile-field">
              <label>Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={profile.dateOfBirth}
                onChange={handleChange}
              />
            </div>
          </div>

          {message && (
            <p className="client-profile-success">
              {message}
            </p>
          )}

          {error && (
            <p className="client-profile-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </section>
  );
}
