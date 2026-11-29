
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import "./ProfileSettings.css";

export default function ProfileSettings() {
  const { user, token, login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    specialization: "",
    qualification: "",
    experience: "",
    bio: "",
    practiceName: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [upgradeRequired, setUpgradeRequired] = useState(false);

  useEffect(() => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      specialization: Array.isArray(user?.specialization)
        ? user.specialization.join(", ")
        : user?.specialization || "",
      qualification: user?.qualification || "",
      experience: user?.experience ?? "",
      bio: user?.bio || "",
      practiceName: user?.practiceName || "",
    });

    setLoading(false);
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");
    setUpgradeRequired(false);

    try {
      const payload = {
        name: formData.name,
        phone: formData.phone,
        specialization: formData.specialization
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        qualification: formData.qualification,
        experience: Number(formData.experience),
        bio: formData.bio,
        practiceName: formData.practiceName,
      };

      const response = await axiosInstance.put(
        "/therapists/my-profile",
        payload
      );

      const updatedTherapist = {
        ...response.data.therapist,
        role: "therapist",
      };

      login(updatedTherapist, token);

      setMessage("Profile updated successfully!");
    } catch (err) {
      if (err.response?.data?.code === "UPGRADE_REQUIRED") {
        setUpgradeRequired(true);
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to update profile. Please try again."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="therapist-profile">Loading profile...</div>;
  }

  if (upgradeRequired) {
    return (
      <div className="therapist-profile">
        <div className="profile-upgrade-prompt">
          <h2>Upgrade Required</h2>

          <p>
            Custom profile features are not included in your current
            subscription plan.
          </p>

          <p>
            Upgrade your subscription to access this feature.
          </p>

          <button
            type="button"
            onClick={() => navigate("/therapist/subscription")}
          >
            View Subscription Plans
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="therapist-profile">
      <div className="profile-header">
        <h1>Profile Settings</h1>
        <p>Manage your professional information.</p>
      </div>

      <form className="profile-form" onSubmit={handleSubmit}>
        <div className="profile-form-group">
          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="profile-form-group">
          <label>Email Address</label>
          <input
            type="email"
            value={formData.email}
            disabled
          />
        </div>

        <div className="profile-form-group">
          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
          />
        </div>

        <div className="profile-form-group">
          <label>Specialization</label>
          <input
            type="text"
            name="specialization"
            value={formData.specialization}
            onChange={handleChange}
            placeholder="Anxiety, Stress Management"
          />
        </div>

        <div className="profile-form-group">
          <label>Qualification</label>
          <input
            type="text"
            name="qualification"
            value={formData.qualification}
            onChange={handleChange}
          />
        </div>

        <div className="profile-form-group">
          <label>Years of Experience</label>
          <input
            type="number"
            name="experience"
            min="0"
            value={formData.experience}
            onChange={handleChange}
          />
        </div>

        <div className="profile-form-group">
          <label>Practice Name</label>
          <input
            type="text"
            name="practiceName"
            value={formData.practiceName}
            onChange={handleChange}
          />
        </div>

        <div className="profile-form-group">
          <label>Professional Bio</label>
          <textarea
            name="bio"
            rows="5"
            value={formData.bio}
            onChange={handleChange}
          />
        </div>

        {message && <p className="profile-success">{message}</p>}
        {error && <p className="profile-error">{error}</p>}

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
