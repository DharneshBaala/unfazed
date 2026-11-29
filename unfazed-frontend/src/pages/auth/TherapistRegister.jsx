import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import "./TherapistRegister.css";

function TherapistRegister() {
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Profile image states
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    qualification: "",
    specialization: "",
    experience: "",
    bio: "",
    practiceName: "",
  });

  // Clean up preview URL
  useEffect(() => {
    return () => {
      if (previewImage) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle profile image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      setSelectedImage(null);
      setPreviewImage("");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must be less than 2 MB.");
      e.target.value = "";
      setSelectedImage(null);
      setPreviewImage("");
      return;
    }

    setError("");
    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      // FormData is required for image uploads
      const requestData = new FormData();

      requestData.append("name", formData.name);
      requestData.append("email", formData.email);
      requestData.append("password", formData.password);
      requestData.append("phone", formData.phone);
      requestData.append("qualification", formData.qualification);
      requestData.append("specialization", formData.specialization);
      requestData.append("experience", formData.experience);
      requestData.append("bio", formData.bio);
      requestData.append("practiceName", formData.practiceName);

      if (selectedImage) {
        requestData.append("profileImage", selectedImage);
      }

      const response = await axiosInstance.post(
        "/auth/therapist/register",
        requestData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setSuccess(
        response.data.message ||
          "Your application has been submitted successfully. Please wait for admin approval."
      );
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Therapist registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="therapist-register-page">
      <div className="therapist-register-container">

        <section className="therapist-register-welcome">
          <div className="therapist-register-welcome-content">
            <Link to="/" className="therapist-register-logo">
              UNFAZED.
            </Link>

            <div className="therapist-register-divider" />

            <span className="therapist-register-label">
              JOIN OUR PROFESSIONAL COMMUNITY
            </span>

            <h1>
              Make a difference in someone's journey to wellness.
            </h1>

            <p>
              Bring your expertise to a platform that values
              compassionate care, meaningful connections, and
              accessible mental wellness.
            </p>

            <div className="therapist-register-benefits">
              <div className="therapist-register-benefit">
                <span className="therapist-register-benefit-icon">✓</span>
                <div>
                  <h3>Connect with Clients</h3>
                  <p>Build meaningful connections with people seeking support.</p>
                </div>
              </div>

              <div className="therapist-register-benefit">
                <span className="therapist-register-benefit-icon">✓</span>
                <div>
                  <h3>Manage Your Practice</h3>
                  <p>Organize appointments and manage your professional profile.</p>
                </div>
              </div>

              <div className="therapist-register-benefit">
                <span className="therapist-register-benefit-icon">✓</span>
                <div>
                  <h3>Make a Positive Impact</h3>
                  <p>Help people take meaningful steps towards mental wellness.</p>
                </div>
              </div>
            </div>

            <div className="therapist-register-community">
              <h3>Your expertise matters.</h3>
              <p>
                Every conversation can make a difference.
                Join a community built around understanding,
                support, and personal growth.
              </p>
            </div>

            <span className="therapist-register-bottom-tagline">
              YOUR EXPERTISE. THEIR JOURNEY. ONE UNFAZED COMMUNITY.
            </span>
          </div>
        </section>

        <section className="therapist-register-form-section">
          <div className="therapist-register-card">

            {success ? (
              <div className="therapist-registration-success">
                <div className="therapist-register-success-icon">
                  ✓
                </div>

                <span className="therapist-register-form-label">
                  APPLICATION RECEIVED
                </span>

                <h2>Application Submitted!</h2>

                <p>{success}</p>

                <p className="therapist-register-success-note">
                  Our admin team will review your professional
                  details. You can log in after your application
                  has been approved.
                </p>

                <Link
                  to="/therapist/login"
                  className="therapist-success-login-link"
                >
                  Go to Therapist Login
                </Link>
              </div>
            ) : (
              <>
                <span className="therapist-register-form-label">
                  THERAPIST PORTAL
                </span>

                <h2>Create Your Account</h2>

                <p className="therapist-register-subtitle">
                  Join the Unfazed professional community.
                  Enter your details to submit your application.
                </p>

                <form onSubmit={handleSubmit} autoComplete="off">

                  <label htmlFor="therapist-name">
                    Full Name
                  </label>
                  <input
                    id="therapist-name"
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />

                  {/* Profile Photo Upload */}
                  <label htmlFor="therapist-profile-image">
                    Profile Photo
                  </label>

                  <div className="therapist-profile-upload">
                    {previewImage && (
                      <div className="therapist-profile-preview">
                        <img
                          src={previewImage}
                          alt="Selected therapist profile preview"
                          style={{
                            width: "110px",
                            height: "110px",
                            borderRadius: "50%",
                            objectFit: "cover",
                            border: "3px solid #ddd",
                            display: "block",
                            marginBottom: "12px",
                          }}
                        />
                      </div>
                    )}

                    <input
                      id="therapist-profile-image"
                      type="file"
                      name="profileImage"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                    />

                    <small>
                      JPG, PNG or WEBP. Maximum size: 2 MB.
                    </small>
                  </div>

                  <label htmlFor="therapist-email">
                    Email Address
                  </label>
                  <input
                    id="therapist-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />

                  <label htmlFor="therapist-password">
                    Password
                  </label>

                  <div className="therapist-register-password-wrapper">
                    <input
                      id="therapist-password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Minimum 8 characters"
                      value={formData.password}
                      onChange={handleChange}
                      minLength={8}
                      required
                    />

                    <button
                      type="button"
                      className="therapist-register-password-toggle"
                      onClick={() =>
                        setShowPassword((previous) => !previous)
                      }
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                    >
                      {showPassword ? (
                        <svg viewBox="0 0 24 24" fill="none"
                          stroke="currentColor" strokeWidth="1.8"
                          strokeLinecap="round" strokeLinejoin="round"
                          aria-hidden="true">
                          <path d="M3 3l18 18" />
                          <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                          <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.1-2.3 3.1" />
                          <path d="M6.2 6.2C3.8 7.6 2.2 10 1.5 12c1 2.5 4.5 7 10.5 7 1.3 0 2.5-.3 3.6-.7" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="none"
                          stroke="currentColor" strokeWidth="1.8"
                          strokeLinecap="round" strokeLinejoin="round"
                          aria-hidden="true">
                          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>

                  <label htmlFor="therapist-phone">
                    Phone Number
                  </label>
                  <input
                    id="therapist-phone"
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />

                  <label htmlFor="therapist-qualification">
                    Qualification
                  </label>
                  <input
                    id="therapist-qualification"
                    type="text"
                    name="qualification"
                    placeholder="e.g. MSc Psychology"
                    value={formData.qualification}
                    onChange={handleChange}
                    required
                  />

                  <label htmlFor="therapist-specialization">
                    Specializations
                  </label>
                  <input
                    id="therapist-specialization"
                    type="text"
                    name="specialization"
                    placeholder="e.g. Anxiety, Depression, Stress"
                    value={formData.specialization}
                    onChange={handleChange}
                    required
                  />

                  <label htmlFor="therapist-experience">
                    Years of Experience
                  </label>
                  <input
                    id="therapist-experience"
                    type="number"
                    name="experience"
                    placeholder="Enter years of experience"
                    value={formData.experience}
                    onChange={handleChange}
                    min="0"
                    max="80"
                    required
                  />

                  <label htmlFor="therapist-practice">
                    Practice Name
                  </label>
                  <input
                    id="therapist-practice"
                    type="text"
                    name="practiceName"
                    placeholder="Enter your practice or clinic name"
                    value={formData.practiceName}
                    onChange={handleChange}
                  />

                  <label htmlFor="therapist-bio">
                    Professional Bio
                  </label>
                  <textarea
                    id="therapist-bio"
                    name="bio"
                    placeholder="Tell clients about your professional background and approach..."
                    value={formData.bio}
                    onChange={handleChange}
                    rows="4"
                    required
                  />

                  <p className="therapist-approval-note">
                    Your registration will be reviewed by the
                    Unfazed admin team. You can log in after
                    your application is approved.
                  </p>

                  {error && (
                    <p className="therapist-register-error" role="alert">
                      {error}
                    </p>
                  )}

                  <button type="submit" disabled={loading}>
                    {loading
                      ? "Submitting Registration..."
                      : "Create Therapist Account"}
                  </button>
                </form>

                <p className="therapist-register-login-link">
                  Already registered?{" "}
                  <Link to="/therapist/login">
                    Sign In
                  </Link>
                </p>

                <p className="therapist-register-login-link">
                  Are you a client?{" "}
                  <Link to="/register">
                    Client Registration
                  </Link>
                </p>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default TherapistRegister;
