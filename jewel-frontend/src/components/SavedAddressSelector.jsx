
import { useEffect, useState } from "react";
import axios from "axios";
import { MapPin, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

const API = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

export default function SavedAddressSelector({
  token,
  onSelect
}) {
  const [addresses, setAddresses] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadAddresses = async () => {
      try {
        const authToken =
          token || localStorage.getItem("aureliaToken");

        if (!authToken) {
          if (active) {
            setError("Please log in to view saved addresses.");
          }
          return;
        }

        const response = await axios.get(
          `${API}/addresses`,
          {
            headers: {
              Authorization: `Bearer ${authToken}`
            }
          }
        );

        if (active) {
          setAddresses(response.data || []);
        }
      } catch (err) {
        if (active) {
          setError("Unable to load saved addresses.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAddresses();

    return () => {
      active = false;
    };
  }, [token]);

  const selectAddress = (address) => {
    setSelectedId(address.id);

    onSelect({
      customerName: address.fullName,
      phone: address.phone,
      address: [
        address.addressLine1,
        address.addressLine2
      ].filter(Boolean).join(", "),
      city: address.city,
      state: address.state,
      pincode: address.pincode
    });
  };

  if (loading) {
    return <p>Loading saved addresses...</p>;
  }

  return (
    <div className="aurelia-saved-address-selector">
      <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
        <h5 className="mb-0">
          <MapPin size={19} className="me-2" />
          Choose Delivery Address
        </h5>

        <Link to="/profile" className="small">
          Manage Addresses
        </Link>
      </div>

      {error && (
        <p className="text-danger small">{error}</p>
      )}

      {addresses.length === 0 && (
        <p className="text-muted small">
          No saved addresses. Enter your delivery
          details below or add an address in My Profile.
        </p>
      )}

      <div className="row g-3">
        {addresses.map((address) => (
          <div className="col-md-6" key={address.id}>
            <button
              type="button"
              onClick={() => selectAddress(address)}
              className={`w-100 text-start p-3 rounded-3 border bg-white ${
                selectedId === address.id
                  ? "border-dark"
                  : ""
              }`}
              aria-pressed={selectedId === address.id}
            >
              <div className="d-flex justify-content-between gap-2 mb-2">
                <strong>{address.label}</strong>

                {selectedId === address.id ? (
                  <CheckCircle2
                    size={19}
                    color="#8c7553"
                  />
                ) : address.defaultAddress ? (
                  <span className="small text-muted">
                    Default
                  </span>
                ) : null}
              </div>

              <div className="small text-muted">
                <strong>{address.fullName}</strong>
                <div>{address.addressLine1}</div>
                {address.addressLine2 && (
                  <div>{address.addressLine2}</div>
                )}
                <div>
                  {address.city}, {address.state}
                  {" - "}{address.pincode}
                </div>
                <div>{address.phone}</div>
              </div>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
