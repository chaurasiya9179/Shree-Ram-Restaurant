"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShoppingBag,
  Truck,
  Utensils,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatInr } from "@/lib/format";
import type {
  GatewayCapabilities,
  PaymentMethod,
  RestaurantSettings,
  ServiceMode,
} from "@/types/domain";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

interface UserData {
  id: string;
  email: string | undefined;
  full_name?: string;
  phone?: string;
}

export function CheckoutClient({
  supabaseConfigured,
  settings,
  gateway,
  user,
}: {
  supabaseConfigured: boolean;
  settings: RestaurantSettings;
  gateway: GatewayCapabilities;
  user: UserData | null;
}) {
  const { items, serviceMode, setServiceMode, subtotalInr, clearCart } =
    useCart();

  const onlinePaymentAvailable =
    settings.online_payment_enabled && gateway.razorpayConfigured;

  const [customerName, setCustomerName] = useState(user?.full_name || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [tableNumber, setTableNumber] = useState("");
  const [guestCount, setGuestCount] = useState("2");
  const [pickupTime, setPickupTime] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryLandmark, setDeliveryLandmark] = useState("");
  const [deliverySector, setDeliverySector] = useState("Sector 38, Gurugram");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    serviceMode === "delivery" ? "cash_on_delivery" : "pay_at_venue"
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    order_number: string;
    total_inr: number;
    service_mode: ServiceMode;
    payment_status: string;
  } | null>(null);

  useEffect(() => {
    if (paymentMethod === "razorpay" && onlinePaymentAvailable) return;
    setPaymentMethod(
      serviceMode === "delivery" ? "cash_on_delivery" : "pay_at_venue"
    );
  }, [serviceMode, onlinePaymentAvailable, paymentMethod]);

  const deliveryFeeInr = useMemo(() => {
    if (serviceMode !== "delivery") return 0;
    return settings.delivery_fee_inr !== null
      ? Number(settings.delivery_fee_inr)
      : 0;
  }, [serviceMode, settings.delivery_fee_inr]);

  const taxInr = useMemo(() => {
    const rate = Number(settings.gst_percentage || 0);
    return Math.round(((subtotalInr * rate) / 100) * 100) / 100;
  }, [subtotalInr, settings.gst_percentage]);

  const totalInr = useMemo(
    () => Math.round((subtotalInr + deliveryFeeInr + taxInr) * 100) / 100,
    [subtotalInr, deliveryFeeInr, taxInr]
  );

  const belowMinimumOrder =
    serviceMode === "delivery" &&
    settings.min_order_inr !== null &&
    subtotalInr < Number(settings.min_order_inr);

  const activeModeDisabled =
    (serviceMode === "dine_in" && !settings.dine_in_enabled) ||
    (serviceMode === "takeaway" && !settings.takeaway_enabled) ||
    (serviceMode === "delivery" && !settings.delivery_enabled);

  const loadRazorpayScript = () =>
    new Promise<boolean>((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (items.length === 0) {
      setErrorMessage("Your cart is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceMode,
          paymentMethod,
          customerName,
          customerPhone,
          customerEmail,
          customerUserId: user?.id || null,
          tableNumber,
          guestCount:
            serviceMode === "dine_in" && guestCount
              ? Number(guestCount)
              : null,
          pickupTimePreference: pickupTime,
          deliveryAddress,
          deliveryLandmark,
          deliverySector,
          notes,
          items: items.map((item) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            specialInstructions: item.specialInstructions,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error || "Unable to place order.");
        setSubmitting(false);
        return;
      }

      if (paymentMethod === "razorpay" && data.razorpay) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          setErrorMessage(
            "Unable to load Razorpay payment modal. Your order was created awaiting payment."
          );
          setSubmitting(false);
          return;
        }

        const rzp = new window.Razorpay({
          key: data.razorpay.keyId,
          amount: data.razorpay.amountPaise,
          currency: data.razorpay.currency,
          name: settings.business_name,
          description: `Order ${data.order.order_number}`,
          order_id: data.razorpay.orderId,
          prefill: {
            name: customerName,
            contact: customerPhone,
            email: customerEmail || undefined,
          },
          theme: { color: "#5C0A1E" },
          handler: async (rzResponse: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: data.order.id,
                razorpayOrderId: rzResponse.razorpay_order_id,
                razorpayPaymentId: rzResponse.razorpay_payment_id,
                razorpaySignature: rzResponse.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              setErrorMessage(
                verifyData.error || "Payment verification failed."
              );
              setSubmitting(false);
              return;
            }
            clearCart();
            setConfirmedOrder({
              order_number: data.order.order_number,
              total_inr: Number(data.order.total_inr),
              service_mode: data.order.service_mode,
              payment_status: verifyData.order.payment_status,
            });
            setSubmitting(false);
          },
          modal: {
            ondismiss: () => {
              setErrorMessage(
                `Payment cancelled before completion. Order ${data.order.order_number} remains awaiting payment.`
              );
              setSubmitting(false);
            },
          },
        });

        rzp.open();
        return;
      }

      clearCart();
      setConfirmedOrder({
        order_number: data.order.order_number,
        total_inr: Number(data.order.total_inr),
        service_mode: data.order.service_mode,
        payment_status: data.order.payment_status,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Network error placing order."
      );
    } finally {
      if (paymentMethod !== "razorpay") {
        setSubmitting(false);
      }
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="royal-card p-8 text-center sm:p-10">
          <CheckCircle2
            className="mx-auto h-14 w-14 text-emerald-700"
            aria-hidden="true"
          />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-gold-700">
            Order Recorded
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-burgundy-950">
            Dhanyavaad, Your Order Is Received
          </h1>
          <p className="mt-3 text-sm text-ink-700">
            Reference Code:{" "}
            <strong className="font-mono text-base text-burgundy-900">
              {confirmedOrder.order_number}
            </strong>
          </p>
          <div className="mt-6 rounded-2xl border border-gold-400/35 bg-ivory-50 p-4 text-sm">
            <div className="flex justify-between py-1">
              <span className="text-ink-600">Total Payable (INR)</span>
              <span className="font-semibold text-burgundy-950">
                {formatInr(confirmedOrder.total_inr)}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-ink-600">Payment Status</span>
              <span className="font-semibold capitalize text-burgundy-900">
                {confirmedOrder.payment_status.replaceAll("_", " ")}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={`/orders/track?code=${encodeURIComponent(
                confirmedOrder.order_number
              )}`}
              className="btn-royal-gold"
            >
              Track Order Live
            </Link>
            <Link href="/menu" className="btn-royal-outline">
              Back to Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-burgundy-950 sm:text-5xl">
        Royal Checkout
      </h1>
      <p className="mt-2 text-sm text-ink-700">
        Complete your {settings.cuisine_type} order for Dine-in, Takeaway, or
        Home Delivery in {settings.city_area}.
      </p>

      {!supabaseConfigured && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>
            Supabase credentials are not configured yet, so live order submission
            will remain disabled until setup is completed.
          </span>
        </div>
      )}

      {items.length === 0 ? (
        <div className="royal-card mt-8 p-10 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-burgundy-700" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-burgundy-950">
            Your Cart Is Empty
          </h2>
          <p className="mt-2 text-sm text-ink-700">
            Add published pure vegetarian dishes from the menu before checking out.
          </p>
          <Link href="/menu" className="btn-royal-burgundy mt-6">
            Browse Royal Menu
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 grid gap-8 lg:grid-cols-12"
        >
          <div className="space-y-6 lg:col-span-7">
            {/* 1. Service Mode Selection */}
            <section className="royal-card p-6">
              <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
                1. Choose Service Mode
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  {
                    value: "dine_in" as const,
                    label: "Dine-in",
                    icon: Utensils,
                    enabled: settings.dine_in_enabled,
                  },
                  {
                    value: "takeaway" as const,
                    label: "Takeaway",
                    icon: ShoppingBag,
                    enabled: settings.takeaway_enabled,
                  },
                  {
                    value: "delivery" as const,
                    label: "Home Delivery",
                    icon: Truck,
                    enabled: settings.delivery_enabled,
                  },
                ].map((mode) => {
                  const Icon = mode.icon;
                  const active = serviceMode === mode.value;
                  return (
                    <button
                      key={mode.value}
                      type="button"
                      disabled={!mode.enabled}
                      onClick={() => setServiceMode(mode.value)}
                      className={`flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition ${
                        active
                          ? "border-burgundy-700 bg-burgundy-800 text-ivory-100"
                          : "border-gold-400/40 bg-ivory-50 text-burgundy-900 hover:bg-gold-100/50"
                      } disabled:cursor-not-allowed disabled:opacity-45`}
                    >
                      <Icon className="h-5 w-5 text-gold-400" />
                      <span className="text-sm font-semibold">{mode.label}</span>
                      {!mode.enabled && (
                        <span className="text-[11px] opacity-80">Paused</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 2. Guest Details */}
            <section className="royal-card p-6">
              <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
                2. Contact & Fulfillment Details
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="customerName" className="royal-label">
                    Full Name *
                  </label>
                  <input
                    id="customerName"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Guest full name"
                    className="royal-input"
                  />
                </div>
                <div>
                  <label htmlFor="customerPhone" className="royal-label">
                    Mobile Number *
                  </label>
                  <input
                    id="customerPhone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit Indian mobile"
                    className="royal-input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="customerEmail" className="royal-label">
                    Email (Optional)
                  </label>
                  <input
                    id="customerEmail"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="For receipt updates"
                    className="royal-input"
                  />
                </div>

                {serviceMode === "dine_in" && (
                  <>
                    <div>
                      <label htmlFor="tableNumber" className="royal-label">
                        Table Number (If seated)
                      </label>
                      <input
                        id="tableNumber"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        placeholder="e.g., T-04 or Walk-in"
                        className="royal-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="guestCount" className="royal-label">
                        Party Size
                      </label>
                      <input
                        id="guestCount"
                        type="number"
                        min={1}
                        max={30}
                        value={guestCount}
                        onChange={(e) => setGuestCount(e.target.value)}
                        className="royal-input"
                      />
                    </div>
                  </>
                )}

                {serviceMode === "takeaway" && (
                  <div className="sm:col-span-2">
                    <label htmlFor="pickupTime" className="royal-label">
                      Preferred Pickup Time
                    </label>
                    <input
                      id="pickupTime"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      placeholder="e.g., As soon as ready / 8:00 PM"
                      className="royal-input"
                    />
                  </div>
                )}

                {serviceMode === "delivery" && (
                  <>
                    <div className="sm:col-span-2">
                      <label htmlFor="deliveryAddress" className="royal-label">
                        Full Delivery Address *
                      </label>
                      <textarea
                        id="deliveryAddress"
                        rows={2}
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="House / Flat / Floor / Tower"
                        className="royal-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="deliverySector" className="royal-label">
                        Sector / Locality *
                      </label>
                      <input
                        id="deliverySector"
                        required
                        value={deliverySector}
                        onChange={(e) => setDeliverySector(e.target.value)}
                        className="royal-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="deliveryLandmark" className="royal-label">
                        Nearby Landmark
                      </label>
                      <input
                        id="deliveryLandmark"
                        value={deliveryLandmark}
                        onChange={(e) => setDeliveryLandmark(e.target.value)}
                        placeholder="Optional landmark"
                        className="royal-input"
                      />
                    </div>
                  </>
                )}

                <div className="sm:col-span-2">
                  <label htmlFor="notes" className="royal-label">
                    Order Notes (Optional)
                  </label>
                  <input
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Allergy instructions, Jain preferences, or gate instructions"
                    className="royal-input"
                  />
                </div>
              </div>
            </section>

            {/* 3. Payment Options */}
            <section className="royal-card p-6">
              <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
                3. Payment Method (INR)
              </h2>
              <div className="mt-4 space-y-3">
                {serviceMode !== "delivery" && (
                  <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-gold-400/40 bg-ivory-50 p-4">
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "pay_at_venue"}
                        onChange={() => setPaymentMethod("pay_at_venue")}
                      />
                      <span>
                        <span className="block text-sm font-semibold text-burgundy-950">
                          Pay at Restaurant / Counter
                        </span>
                        <span className="block text-xs text-ink-600">
                          Settle bill in INR during Dine-in or Takeaway pickup
                        </span>
                      </span>
                    </span>
                  </label>
                )}

                {serviceMode === "delivery" && (
                  <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-gold-400/40 bg-ivory-50 p-4">
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "cash_on_delivery"}
                        onChange={() => setPaymentMethod("cash_on_delivery")}
                      />
                      <span>
                        <span className="block text-sm font-semibold text-burgundy-950">
                          Cash / UPI upon Delivery
                        </span>
                        <span className="block text-xs text-ink-600">
                          Pay upon receiving your sealed vegetarian order
                        </span>
                      </span>
                    </span>
                  </label>
                )}

                <div
                  className={`rounded-2xl border p-4 ${
                    onlinePaymentAvailable
                      ? "border-gold-400/45 bg-white"
                      : "border-gold-400/25 bg-ivory-200/60 opacity-80"
                  }`}
                >
                  <label className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        disabled={!onlinePaymentAvailable}
                        checked={paymentMethod === "razorpay"}
                        onChange={() => setPaymentMethod("razorpay")}
                      />
                      <span>
                        <span className="flex items-center gap-2 text-sm font-semibold text-burgundy-950">
                          <CreditCard className="h-4 w-4 text-gold-600" />
                          <span>Online Payment (Razorpay INR)</span>
                        </span>
                        <span className="block text-xs text-ink-600">
                          {onlinePaymentAvailable
                            ? "UPI, Cards, NetBanking via verified Razorpay gateway"
                            : "Unavailable until Razorpay credentials are configured and enabled by the owner."}
                        </span>
                      </span>
                    </span>
                    {!onlinePaymentAvailable && (
                      <Lock className="h-4 w-4 shrink-0 text-ink-500" />
                    )}
                  </label>
                </div>
              </div>
            </section>
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-5">
            <div className="royal-card sticky top-24 p-6">
              <h2 className="font-serif text-2xl font-semibold text-burgundy-950">
                Order Summary
              </h2>
              <ul className="mt-4 divide-y divide-gold-400/20 text-sm">
                {items.map((item) => (
                  <li
                    key={item.menuItemId}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="font-medium text-burgundy-950">
                        {item.name} × {item.quantity}
                      </p>
                      {item.specialInstructions && (
                        <p className="text-xs italic text-ink-600">
                          {item.specialInstructions}
                        </p>
                      )}
                    </div>
                    <span className="font-semibold text-burgundy-900">
                      {formatInr(item.priceInr * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-gold-400/30 pt-4 text-sm">
                <div className="flex justify-between text-ink-700">
                  <span>Items Subtotal</span>
                  <span>{formatInr(subtotalInr)}</span>
                </div>
                {serviceMode === "delivery" && (
                  <div className="flex justify-between text-ink-700">
                    <span>Delivery Fee</span>
                    <span>
                      {settings.delivery_fee_inr !== null
                        ? formatInr(deliveryFeeInr)
                        : "Unset (₹0)"}
                    </span>
                  </div>
                )}
                {Number(settings.gst_percentage) > 0 && (
                  <div className="flex justify-between text-ink-700">
                    <span>GST ({settings.gst_percentage}%)</span>
                    <span>{formatInr(taxInr)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-gold-400/30 pt-3 font-serif text-2xl font-bold text-burgundy-950">
                  <span>Total (INR)</span>
                  <span>{formatInr(totalInr)}</span>
                </div>
              </div>

              {belowMinimumOrder && (
                <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                  Minimum order for Home Delivery is{" "}
                  {formatInr(settings.min_order_inr)}.
                </p>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={
                  submitting ||
                  !supabaseConfigured ||
                  !settings.accepting_orders ||
                  activeModeDisabled ||
                  belowMinimumOrder
                }
                className="btn-royal-gold mt-6 w-full"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <span>
                    {paymentMethod === "razorpay"
                      ? `Proceed to Pay ${formatInr(totalInr)}`
                      : `Place Order · ${formatInr(totalInr)}`}
                  </span>
                )}
              </button>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
