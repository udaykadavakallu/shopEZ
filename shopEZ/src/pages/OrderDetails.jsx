import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data.order || res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container mt-5">Loading order...</div>;
  if (!order) return <div className="container mt-5">Order not found</div>;

  const statusMap = {
    placed: 1,
    confirmed: 2,
    processing: 2,
    packed: 2,
    out_for_delivery: 3,
    shipped: 3,
    delivered: 4,
  };
  const currentStep = statusMap[order.status] || 1;

  const steps = [
    { num: 1, label: "Placed" },
    { num: 2, label: "Processing" },
    { num: 3, label: "Shipped" },
    { num: 4, label: "Delivered" },
  ];

  const addr = order.shippingAddress || {};

  return (
    <div className="container py-4">
      <p className="text-danger small mb-2">
        Arriving by Wednesday, 23 December
      </p>

      {/* 4-Step Progress Bar */}
      <div className="d-flex justify-content-between align-items-center mb-5 px-4">
        {steps.map((step) => {
          const isCompleted = currentStep > step.num;
          const isCurrent = currentStep === step.num;
          return (
            <div key={step.num} className="text-center">
              <div
                className="rounded-circle d-inline-flex align-items-center justify-content-center mx-auto"
                style={{
                  width: 32,
                  height: 32,
                  border: isCompleted || isCurrent ? "2px solid #d9534f" : "2px solid #ccc",
                  background: "#fff",
                  color: isCompleted ? "#d9534f" : "#666",
                  fontWeight: "bold",
                }}
              >
                {isCompleted ? "✓" : step.num}
              </div>
              <div className="small mt-1">{step.label}</div>
            </div>
          );
        })}
      </div>

      <div className="row g-4">
        {/* Left: Items */}
        <div className="col-md-8">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              {order.items?.map((item, idx) => (
                <div key={idx} className="d-flex align-items-center mb-3">
                  <img
                    src={item.product?.images?.[0] || "https://via.placeholder.com/80"}
                    alt={item.name}
                    style={{
                      width: 80,
                      height: 80,
                      objectFit: "cover",
                      borderRadius: 10,
                    }}
                    className="me-3"
                  />
                  <div className="flex-grow-1">
                    <div className="fw-semibold">{item.name}</div>
                    <div className="text-danger small">
                      ₹{item.price?.toLocaleString("en-IN")} × {item.quantity}
                    </div>
                  </div>
                  <div className="fw-bold">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Summary */}
        <div className="col-md-4">
          <div className="card shadow-sm border-0 p-3">
            <h6 className="fw-bold">Delivery address</h6>
            <p className="small mb-1">
              {addr.label || order.customer?.name || "sri"}
              <br />
              {[addr.line1, addr.city, addr.state].filter(Boolean).join(", ")}
              <br />
              {addr.postalCode}
              <br />
              📞 {addr.phone || order.customer?.phone || ""}
            </p>

            <h6 className="fw-bold mt-3">Payment</h6>
            <p className="small text-muted mb-3">
              {order.paymentMethod === "cod" ? "Cash on delivery" : order.paymentMethod}
            </p>

            <div className="d-flex justify-content-between small mb-1">
              <span>Items</span>
              <span>₹{order.totalAmount?.toLocaleString("en-IN")}</span>
            </div>
            <div className="d-flex justify-content-between small mb-2">
              <span>Delivery</span>
              <span>Free</span>
            </div>
            <hr className="my-2" />
            <div className="d-flex justify-content-between fw-bold mb-3">
              <span>Total</span>
              <span>₹{order.totalAmount?.toLocaleString("en-IN")}</span>
            </div>

            <button
              className="btn w-100 text-white fw-semibold mb-2"
              style={{ background: "#e08b3c", borderRadius: 25 }}
              onClick={() => navigate("/orders")}
            >
              View my orders
            </button>

            <button
              className="btn w-100 btn-outline-secondary"
              style={{ borderRadius: 25 }}
              onClick={() => navigate("/")}
            >
              Continue shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}