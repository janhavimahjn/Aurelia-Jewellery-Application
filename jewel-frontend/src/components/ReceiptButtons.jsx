
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Eye,
  Download,
  X,
  FileText,
  Loader2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api";

export default function ReceiptButtons({ orderId }) {
  const { token } = useAuth();

  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!previewUrl) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setPreviewUrl(null);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [previewUrl]);

  const fetchPdf = async () => {
    if (!token) {
      throw new Error("Please log in to view your receipt.");
    }

    const response = await axios.get(
      `${API_BASE_URL}/receipts/${orderId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/pdf",
        },
        responseType: "blob",
      }
    );

    const pdf = response.data;

    if (!pdf || pdf.size === 0) {
      throw new Error("The receipt PDF is empty.");
    }

    const signature = await pdf.slice(0, 5).text();

    if (signature !== "%PDF-") {
      throw new Error("The server did not return a valid PDF.");
    }

    return pdf;
  };

  const getErrorMessage = async (err) => {
    if (err.response?.data instanceof Blob) {
      try {
        const text = await err.response.data.text();
        const data = JSON.parse(text);

        return (
          data.message ||
          data.error ||
          "Receipt is unavailable."
        );
      } catch {
        return "Unable to load the receipt PDF.";
      }
    }

    return (
      err.message ||
      "Something went wrong while loading the receipt."
    );
  };

  const viewReceipt = async () => {
    if (loading) return;

    setError("");
    setLoading("view");

    try {
      const pdf = await fetchPdf();
      const url = URL.createObjectURL(pdf);

      setPreviewUrl(url);
    } catch (err) {
      setError(await getErrorMessage(err));
    } finally {
      setLoading("");
    }
  };

  const downloadReceipt = async () => {
    if (loading) return;

    setError("");
    setLoading("download");

    try {
      const pdf = await fetchPdf();
      const url = URL.createObjectURL(pdf);

      const link = document.createElement("a");

      link.href = url;
      link.download = `Aurelia-Receipt-${orderId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 60000);
    } catch (err) {
      setError(await getErrorMessage(err));
    } finally {
      setLoading("");
    }
  };

  const closePreview = () => {
    setPreviewUrl(null);
  };

  useEffect(() => {
    if (!previewUrl) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [previewUrl]);

  return (
    <>
      {/* Modern receipt buttons */}
      <div className="receipt-actions">
        <button
          type="button"
          className="receipt-modern-btn receipt-view-btn"
          onClick={viewReceipt}
          disabled={!!loading}
        >
          {loading === "view" ? (
            <Loader2
              size={17}
              className="receipt-spinner"
            />
          ) : (
            <Eye size={17} strokeWidth={1.8} />
          )}

          <span>
            {loading === "view"
              ? "Opening..."
              : "View Receipt"}
          </span>
        </button>

        <button
          type="button"
          className="receipt-modern-btn receipt-download-btn"
          onClick={downloadReceipt}
          disabled={!!loading}
        >
          {loading === "download" ? (
            <Loader2
              size={17}
              className="receipt-spinner"
            />
          ) : (
            <Download size={17} strokeWidth={1.8} />
          )}

          <span>
            {loading === "download"
              ? "Downloading..."
              : "Download Receipt"}
          </span>
        </button>
      </div>

      {error && (
        <div className="receipt-error" role="alert">
          {error}
        </div>
      )}

      {/* PDF preview modal */}
      {previewUrl && (
        <div
          className="receipt-modal-overlay"
          onClick={closePreview}
        >
          <div
            className="receipt-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Receipt for order ${orderId}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="receipt-modal-header">
              <div className="receipt-modal-title">
                <div className="receipt-file-icon">
                  <FileText size={22} />
                </div>

                <div>
                  <h3>Order Receipt</h3>
                  <p>Order #{orderId} · Aurelia Jewellery</p>
                </div>
              </div>

              <button
                type="button"
                className="receipt-close"
                onClick={closePreview}
                aria-label="Close receipt"
              >
                <X size={20} />
              </button>
            </div>

            <div className="receipt-pdf-container">
              <iframe
                src={previewUrl}
                title={`Aurelia Receipt ${orderId}`}
                className="receipt-pdf-frame"
              />
            </div>

            <div className="receipt-modal-footer">
              <span>
                Thank you for shopping with Aurelia.
              </span>

              <button
                type="button"
                className="receipt-modern-btn receipt-download-btn"
                onClick={downloadReceipt}
                disabled={!!loading}
              >
                <Download size={17} />

                {loading === "download"
                  ? "Downloading..."
                  : "Download PDF"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
