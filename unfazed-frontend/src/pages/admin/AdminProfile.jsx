
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import "./AdminProfile.css";

export default function AdminProfile() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    const fetchAdminProfile = async () => {
      try {
        const response = await axiosInstance.get("/admin/profile");

        if (response.data.success) {
          setAdmin(response.data.admin);
        }
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Unable to load admin profile"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAdminProfile();
  }, []);

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from current password."
      );
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await axiosInstance.put(
        "/admin/change-password",
        {
          currentPassword,
          newPassword,
        }
      );

      setPasswordMessage(response.data.message);

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("role");

      navigate("/admin/login", { replace: true });
    } catch (error) {
      setPasswordError(
        error.response?.data?.message ||
          "Unable to change password."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading) {
    return <div className="admin-profile">Loading profile...</div>;
  }

  if (error) {
    return <div className="admin-profile">{error}</div>;
  }

  if (!admin) {
    return (
      <div className="admin-profile">
        Admin profile not found.
      </div>
    );
  }

  return (
    <div className="admin-profile">
      <div className="admin-profile-header">
        <h1>Admin Profile</h1>
        <p>View your administrator account details.</p>
      </div>

      <div className="admin-profile-card">
        <div className="admin-profile-avatar">
          {admin.name?.charAt(0).toUpperCase()}
        </div>

        <h2>{admin.name}</h2>
        <p className="admin-profile-role">Administrator</p>

        <div className="admin-profile-details">
          <div className="admin-profile-detail">
            <span>Name</span>
            <strong>{admin.name}</strong>
          </div>

          <div className="admin-profile-detail">
            <span>Email Address</span>
            <strong>{admin.email}</strong>
          </div>

          <div className="admin-profile-detail">
            <span>Account Status</span>
            <strong>{admin.accountStatus}</strong>
          </div>

          <div className="admin-profile-detail">
            <span>Account Created</span>
            <strong>
              {new Date(admin.createdAt).toLocaleDateString()}
            </strong>
          </div>
        </div>
      </div>

      <div className="admin-password-card">
        <h2>Change Password</h2>
        <p>Update your administrator account password.</p>

        <form onSubmit={handlePasswordChange}>
          {/* Current Password */}
          <div className="admin-password-field">
            <label>Current Password</label>

            <div className="admin-password-input-wrapper">
              <input
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="admin-password-eye"
                onClick={() =>
                  setShowCurrentPassword(!showCurrentPassword)
                }
                aria-label={
                  showCurrentPassword ? "Hide password" : "Show password"
                }
              >
                {showCurrentPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="admin-password-field">
            <label>New Password</label>

            <div className="admin-password-input-wrapper">
              <input
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                autoComplete="new-password"
                minLength={8}
                required
              />

              <button
                type="button"
                className="admin-password-eye"
                onClick={() => setShowNewPassword(!showNewPassword)}
                aria-label={
                  showNewPassword ? "Hide password" : "Show password"
                }
              >
                {showNewPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          {/* Confirm New Password */}
          <div className="admin-password-field">
            <label>Confirm New Password</label>

            <div className="admin-password-input-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="admin-password-eye"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          {passwordError && (
            <p className="admin-password-error">{passwordError}</p>
          )}

          {passwordMessage && (
            <p className="admin-password-success">{passwordMessage}</p>
          )}

          <button
            type="submit"
            className="admin-password-button"
            disabled={passwordLoading}
          >
            {passwordLoading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}


