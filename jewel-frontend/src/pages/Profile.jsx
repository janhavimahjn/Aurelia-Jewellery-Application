
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  UserRound,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Star,
  Save,
  X,
  ArrowLeft,
  House,
  BriefcaseBusiness
} from "lucide-react";

import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

import "../styles/Profile.css";

const API = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

const emptyAddress = {
  label: "Home",
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
  defaultAddress: false
};

const getError = (err) =>
  err.response?.data?.message ||
  err.response?.data?.detail ||
  "Something went wrong. Please try again.";

export default function Profile() {
  const { token } = useAuth();
  const { cartCount } = useCart();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [addresses, setAddresses] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState(emptyAddress);

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [busyAddressId, setBusyAddressId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const authConfig = useCallback(() => ({
    headers: {
      Authorization: `Bearer ${
        token || localStorage.getItem("aureliaToken")
      }`
    }
  }), [token]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [profileResponse, addressResponse] =
        await Promise.all([
          axios.get(`${API}/profile/me`, authConfig()),
          axios.get(`${API}/addresses`, authConfig())
        ]);

      setProfile({
        name: profileResponse.data.name || "",
        email: profileResponse.data.email || "",
        phone: profileResponse.data.phone || ""
      });

      setAddresses(
        Array.isArray(addressResponse.data)
          ? addressResponse.data
          : []
      );
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, [authConfig]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refreshAddresses = async () => {
    const response = await axios.get(
      `${API}/addresses`,
      authConfig()
    );

    setAddresses(response.data);
  };

  const updateProfileField = (event) => {
    const { name, value } = event.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.put(
        `${API}/profile/me`,
        {
          name: profile.name.trim(),
          phone: profile.phone.trim()
        },
        authConfig()
      );

      setProfile({
        name: response.data.name || "",
        email: response.data.email || "",
        phone: response.data.phone || ""
      });

      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(getError(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const openAddAddress = () => {
    setEditingId(null);

    setAddressForm({
      ...emptyAddress,
      fullName: profile.name,
      phone: profile.phone,
      defaultAddress: addresses.length === 0
    });

    setShowAddressForm(true);
    setError("");
    setSuccess("");
  };

  const openEditAddress = (address) => {
    setEditingId(address.id);

    setAddressForm({
      label: address.label,
      fullName: address.fullName,
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 || "",
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      defaultAddress: address.defaultAddress
    });

    setShowAddressForm(true);
    setError("");
    setSuccess("");
  };

  const updateAddressField = (event) => {
    const { name, value, type, checked } = event.target;

    setAddressForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const closeAddressForm = () => {
    setShowAddressForm(false);
    setEditingId(null);
    setAddressForm(emptyAddress);
  };

  const saveAddress = async (event) => {
    event.preventDefault();
    setSavingAddress(true);
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        await axios.put(
          `${API}/addresses/${editingId}`,
          addressForm,
          authConfig()
        );
      } else {
        await axios.post(
          `${API}/addresses`,
          addressForm,
          authConfig()
        );
      }

      await refreshAddresses();
      closeAddressForm();

      setSuccess(
        editingId
          ? "Address updated successfully."
          : "Address added successfully."
      );
    } catch (err) {
      setError(getError(err));
    } finally {
      setSavingAddress(false);
    }
  };

  const setDefaultAddress = async (id) => {
    setBusyAddressId(id);
    setError("");
    setSuccess("");

    try {
      await axios.put(
        `${API}/addresses/${id}/default`,
        {},
        authConfig()
      );

      await refreshAddresses();
      setSuccess("Default address updated.");
    } catch (err) {
      setError(getError(err));
    } finally {
      setBusyAddressId(null);
    }
  };

  const deleteAddress = async (id) => {
    if (!window.confirm("Delete this saved address?")) {
      return;
    }

    setBusyAddressId(id);
    setError("");
    setSuccess("");

    try {
      await axios.delete(
        `${API}/addresses/${id}`,
        authConfig()
      );

      await refreshAddresses();
      setSuccess("Address deleted successfully.");
    } catch (err) {
      setError(getError(err));
    } finally {
      setBusyAddressId(null);
    }
  };

  return (
    <>
      <Navbar cartCount={cartCount} />

      <main className="container aurelia-profile-page">

        <div className="aurelia-profile-header">
          <div>
            <span className="aurelia-profile-kicker">
              AURELIA / MY ACCOUNT
            </span>

            <h1>My Profile</h1>

            <p>
              Manage your personal information and
              delivery addresses.
            </p>
          </div>

          <Link to="/" className="aurelia-profile-back">
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        )}

        {loading ? (
          <div className="aurelia-profile-loading">
            <div className="spinner-border" />
            <p>Loading your profile...</p>
          </div>
        ) : (
          <>
            {/* PERSONAL INFORMATION */}

            <section className="aurelia-profile-panel">
              <div className="aurelia-profile-section-heading">
                <div className="aurelia-profile-heading-icon">
                  <UserRound size={22} />
                </div>

                <div>
                  <h2>Personal Information</h2>
                  <p>
                    Keep your contact details up to date.
                  </p>
                </div>
              </div>

              <form onSubmit={saveProfile}>
                <div className="aurelia-profile-form-grid">
                  <div className="aurelia-profile-field">
                    <label htmlFor="profile-name">
                      Full Name
                    </label>

                    <input
                      id="profile-name"
                      name="name"
                      value={profile.name}
                      onChange={updateProfileField}
                      required
                      maxLength={100}
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="aurelia-profile-field">
                    <label htmlFor="profile-phone">
                      Phone Number
                    </label>

                    <input
                      id="profile-phone"
                      name="phone"
                      type="tel"
                      value={profile.phone}
                      onChange={updateProfileField}
                      maxLength={10}
                      pattern="[6-9][0-9]{9}"
                      placeholder="10-digit phone number"
                    />
                  </div>

                  <div className="aurelia-profile-field full-width">
                    <label htmlFor="profile-email">
                      Email Address
                    </label>

                    <input
                      id="profile-email"
                      type="email"
                      value={profile.email}
                      readOnly
                    />

                    <small>
                      Your login email cannot be changed here.
                    </small>
                  </div>
                </div>

                <div className="aurelia-profile-form-actions">
                  <button
                    type="submit"
                    className="aurelia-profile-primary-btn"
                    disabled={savingProfile}
                  >
                    <Save size={17} />
                    {savingProfile
                      ? "Saving..."
                      : "Save Profile"}
                  </button>
                </div>
              </form>
            </section>

            {/* ADDRESS BOOK */}

            <section className="aurelia-profile-panel">
              <div className="aurelia-profile-address-header">
                <div className="aurelia-profile-section-heading">
                  <div className="aurelia-profile-heading-icon">
                    <MapPin size={22} />
                  </div>

                  <div>
                    <h2>My Address Book</h2>
                    <p>
                      Manage your saved delivery addresses.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="aurelia-profile-primary-btn"
                  onClick={openAddAddress}
                >
                  <Plus size={17} />
                  Add Address
                </button>
              </div>

              {/* ADDRESS FORM */}

              {showAddressForm && (
                <form
                  onSubmit={saveAddress}
                  className="aurelia-address-form"
                >
                  <div className="aurelia-address-form-heading">
                    <h3>
                      {editingId
                        ? "Edit Address"
                        : "Add New Address"}
                    </h3>

                    <button
                      type="button"
                      onClick={closeAddressForm}
                      aria-label="Close address form"
                      className="aurelia-profile-icon-btn"
                    >
                      <X size={19} />
                    </button>
                  </div>

                  <div className="aurelia-profile-form-grid">
                    {[
                      ["label", "Address Label", "Home / Office"],
                      ["fullName", "Full Name", "Recipient name"],
                      ["phone", "Phone Number", "10-digit number"],
                      ["addressLine1", "Address Line 1", "Flat, building, street"],
                      ["addressLine2", "Address Line 2", "Landmark (optional)"],
                      ["city", "City", "Enter city"],
                      ["state", "State", "Enter state"],
                      ["pincode", "Pincode", "6-digit pincode"]
                    ].map(([name, label, placeholder]) => (
                      <div
                        key={name}
                        className={`aurelia-profile-field ${
                          name === "addressLine1" ||
                          name === "addressLine2"
                            ? "full-width"
                            : ""
                        }`}
                      >
                        <label htmlFor={`address-${name}`}>
                          {label}
                        </label>

                        <input
                          id={`address-${name}`}
                          name={name}
                          value={addressForm[name]}
                          onChange={updateAddressField}
                          placeholder={placeholder}
                          required={name !== "addressLine2"}
                          maxLength={
                            name === "pincode" ? 6 :
                            name === "phone" ? 10 :
                            name === "label" ? 30 :
                            name.startsWith("addressLine") ? 500 :
                            100
                          }
                          pattern={
                            name === "phone"
                              ? "[6-9][0-9]{9}"
                              : name === "pincode"
                              ? "[0-9]{6}"
                              : undefined
                          }
                        />
                      </div>
                    ))}
                  </div>

                  <label className="aurelia-address-default-check">
                    <input
                      type="checkbox"
                      name="defaultAddress"
                      checked={addressForm.defaultAddress}
                      onChange={updateAddressField}
                    />
                    Set as my default delivery address
                  </label>

                  <div className="aurelia-profile-form-actions">
                    <button
                      type="submit"
                      className="aurelia-profile-primary-btn"
                      disabled={savingAddress}
                    >
                      <Save size={17} />
                      {savingAddress
                        ? "Saving..."
                        : "Save Address"}
                    </button>

                    <button
                      type="button"
                      className="aurelia-profile-secondary-btn"
                      onClick={closeAddressForm}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* SAVED ADDRESSES */}

              {addresses.length === 0 ? (
                <div className="aurelia-profile-empty">
                  <MapPin size={35} />

                  <h3>No saved addresses</h3>

                  <p>
                    Add your first delivery address
                    for faster checkout.
                  </p>
                </div>
              ) : (
                <div className="aurelia-address-grid">
                  {addresses.map((address) => {
                    const busy =
                      busyAddressId === address.id;

                    return (
                      <div
                        className={`aurelia-address-card ${
                          address.defaultAddress
                            ? "is-default"
                            : ""
                        }`}
                        key={address.id}
                      >
                        <div className="aurelia-address-card-top">
                          <div className="aurelia-address-card-icon">
                            {address.label.toLowerCase() ===
                            "office" ? (
                              <BriefcaseBusiness size={20} />
                            ) : (
                              <House size={20} />
                            )}
                          </div>

                          {address.defaultAddress && (
                            <span className="aurelia-address-default-badge">
                              <Star size={13} />
                              Default
                            </span>
                          )}
                        </div>

                        <h3>{address.label}</h3>

                        <strong>{address.fullName}</strong>

                        <p>
                          {address.addressLine1}
                          {address.addressLine2 &&
                            `, ${address.addressLine2}`}
                          <br />
                          {address.city}, {address.state}
                          {" - "}
                          {address.pincode}
                        </p>

                        <small>{address.phone}</small>

                        <div className="aurelia-address-card-actions">
                          <button
                            type="button"
                            onClick={() =>
                              openEditAddress(address)
                            }
                            disabled={busy}
                          >
                            <Pencil size={15} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              deleteAddress(address.id)
                            }
                            disabled={busy}
                          >
                            <Trash2 size={15} />
                            Delete
                          </button>

                          {!address.defaultAddress && (
                            <button
                              type="button"
                              onClick={() =>
                                setDefaultAddress(address.id)
                              }
                              disabled={busy}
                            >
                              <Star size={15} />
                              Set Default
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <Footer />
    </>
  );
}
