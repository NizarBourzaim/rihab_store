"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import Image from "next/image";
import { useCart } from "../../context/CartContext";
import API_URL from "../../utils/api";
import bankDetails from "../../utils/bankDetails";
import BackButton from "../../components/BackButton";
import { useLanguage } from "../../context/LanguageContext";
import { trackBeginCheckout, trackPurchase, trackRemoveFromCart } from "../../utils/gtag";

function CopyField({ label, value, t }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center justify-between gap-3 bg-white/5 border border-white/10 rounded-2xl p-4">
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-widest text-white/40">{label}</p>
        <p className="font-mono text-white break-all mt-1">{value}</p>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        className="shrink-0 bg-white/10 hover:bg-white/20 border border-white/10 text-white px-4 py-2 rounded-xl text-sm transition-colors"
      >
        {copied ? t("copied") : t("copy")}
      </button>
    </div>
  );
}

export default function CartPage() {
  const { t } = useLanguage();
  const { cartItems = [], removeFromCart, updateQty, clearCart } = useCart();

  const [customer, setCustomer] = useState({
    customerName: "",
    customerPhone: "",
    customerAddress: "",
  });

  const [orderInfo, setOrderInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [proofFile, setProofFile] = useState(null);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [proofSubmitted, setProofSubmitted] = useState(false);
  const [proofError, setProofError] = useState("");

  // Removed automatic pre-filling of customer info to keep it clean for every order
  useEffect(() => {
    // Info is now empty by default as requested
  }, []);

  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0),
    0
  );

  const handleOrder = async () => {
    if (!customer.customerName || !customer.customerPhone || !customer.customerAddress) {
      alert(t("fillAllFields"));
      return;
    }

    if (!/^[5-7]\d{8}$/.test(customer.customerPhone)) {
      alert(t("invalidPhone"));
      return;
    }

    if (cartItems.length === 0) {
      alert(t("emptyCart"));
      return;
    }

    try {
      setLoading(true);
      trackBeginCheckout(cartItems, total);

      const payload = {
        customerName: customer.customerName,
        customerPhone: `+212${customer.customerPhone}`,
        customerAddress: customer.customerAddress,
        items: cartItems.map((item) => ({
          productId: item._id,
          name: item.name,
          price: Number(item.price || 0),
          qty: Number(item.qty || 1),
          size: item.selectedSize || "",
          image: item.image || "",
        })),
        total,
      };

      const { data } = await axios.post(
        `${API_URL}/api/orders/whatsapp`,
        payload
      );

      setOrderInfo(data);
      trackPurchase(payload.items, total, data?.orderId || data?.orderNumber || "");
      setIsSuccess(true);
      clearCart();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create order.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitProof = async () => {
    if (!proofFile) {
      setProofError(t("proofRequired"));
      return;
    }

    setProofError("");
    setUploadingProof(true);

    try {
      const formData = new FormData();
      formData.append("proof", proofFile);

      await axios.post(
        `${API_URL}/api/orders/${orderInfo.orderId}/payment-proof`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setProofSubmitted(true);
    } catch (error) {
      setProofError(error.response?.data?.message || t("proofUploadFailed"));
    } finally {
      setUploadingProof(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <BackButton fallbackUrl="/products" />

      <h1 className="text-3xl font-bold mb-6 text-gold-gradient">{t("cart")}</h1>

      {isSuccess ? (
        <div className="glass rounded-[32px] p-10 text-center animate-fade-in">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border ${
              proofSubmitted
                ? "bg-green-500/20 text-green-500 border-green-500/30"
                : "bg-amber-500/20 text-amber-400 border-amber-500/30"
            }`}
          >
            {proofSubmitted ? (
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 3h12" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 21h12" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 3c0 5.5 4 6.5 5 9c-1 2.5 -5 3.5 -5 9" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 3c0 5.5 -4 6.5 -5 9c1 2.5 5 3.5 5 9" />
              </svg>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4 whitespace-nowrap">
            {proofSubmitted ? t("orderConfirmed") : t("orderSuccess")}
          </h2>

          {proofSubmitted && (
            <p className="text-white/70 text-lg mb-4 max-w-md mx-auto">
              {t("orderNumber")} <span className="text-[#D4AF37] font-mono font-bold">#{orderInfo?.orderNumber}</span>. {t("contactSoon")}
            </p>
          )}

          {proofSubmitted && (
            <div className="max-w-md mx-auto mb-8 bg-[rgba(212,175,55,0.08)] border border-[rgba(212,175,55,0.3)] rounded-2xl p-4">
              <p className="text-[rgba(251,245,183,0.9)] text-sm">{t("deliveryNotice")}</p>
            </div>
          )}

          {proofSubmitted && orderInfo?.hasPreorderItems && (
            <div className="text-left max-w-md mx-auto mb-8 bg-purple-500/10 border border-purple-500/30 rounded-2xl p-4">
              <p className="text-purple-200 text-sm">{t("preorderOrderNotice")}</p>
              <ul className="mt-2 space-y-1">
                {orderInfo.preorderItems?.map((item, idx) => (
                  <li key={idx} className="text-purple-200/80 text-xs">
                    • {item.name}
                    {item.preorderDate && ` — ${t("expectedAvailability")} ${new Date(item.preorderDate).toLocaleDateString()}`}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!proofSubmitted && (
            <>
              <div className="text-left max-w-md mx-auto mb-8 bg-white/5 border border-white/10 rounded-3xl p-6">
                <h3 className="text-xl font-bold text-gold-gradient mb-4 text-center">
                  {t("bankTransferDetails")}
                </h3>

                <div className="grid gap-3">
                  <CopyField label={t("bankNameLabel")} value={bankDetails.bankName} t={t} />
                  <CopyField label={t("ribLabel")} value={bankDetails.rib} t={t} />
                  <CopyField label={t("accountHolderLabel")} value={bankDetails.accountHolder} t={t} />
                  <CopyField label={t("paymentReference")} value={orderInfo?.orderNumber || ""} t={t} />
                </div>

                <p className="text-white/50 text-sm mt-4">{t("paymentReferenceNote")}</p>
              </div>

              <div className="max-w-md mx-auto -mt-4 mb-8 text-center text-white/60 text-sm leading-relaxed">
                <p>{t("depositDeliveryNotice")}</p>
                <p>{t("instantTransferNotice")}</p>
              </div>

              <div className="text-left max-w-md mx-auto bg-white/5 border border-white/10 rounded-3xl p-6">
                <h3 className="text-xl font-bold text-gold-gradient mb-2 text-center">
                  {t("uploadProofTitle")}
                </h3>
                <p className="text-white/50 text-sm mb-4 text-center">
                  {t("uploadProofInstructions")}
                </p>

                {proofError && (
                  <p className="text-red-400 text-sm mb-3 text-center">{proofError}</p>
                )}

                <label className="flex items-center justify-between gap-3 bg-white/5 border border-white/10 rounded-2xl p-4 cursor-pointer hover:bg-white/10 transition-colors">
                  <span className="text-white/70 text-sm truncate">
                    {proofFile ? proofFile.name : t("noFileChosen")}
                  </span>
                  <span className="shrink-0 bg-white/10 border border-white/10 text-white px-4 py-2 rounded-xl text-sm">
                    {t("chooseFile")}
                  </span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => setProofFile(e.target.files[0] || null)}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleSubmitProof}
                  disabled={uploadingProof}
                  className="btn-main w-full mt-4 disabled:opacity-60"
                >
                  {uploadingProof ? t("submittingProof") : t("submitProof")}
                </button>
              </div>
            </>
          )}

          {proofSubmitted && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products" className="btn-main px-8">
                {t("continueShopping")}
              </Link>
              {orderInfo?.downloadUrl && (
                <a
                  href={`${API_URL}${orderInfo.downloadUrl}`}
                  className="btn-secondary px-8 flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  {t("downloadReceipt")}
                </a>
              )}
            </div>
          )}
        </div>
      ) : cartItems.length === 0 ? (
        <div className="glass rounded-3xl p-8 text-center text-white">
          <p className="text-lg text-white/70">{t("emptyCart")}</p>
          <Link
            href="/products"
            className="inline-block mt-6 btn-main"
          >
            {t("goToProducts")}
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-5">
            {cartItems.map((item) => {
              const itemKey = item.cartItemId || item._id;
              return (
                <div
                  key={itemKey}
                  className="glass rounded-3xl p-5 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >
                  <div className="flex items-center gap-5">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={96}
                        height={96}
                        className="w-24 h-24 object-cover rounded-2xl opacity-90"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-2xl bg-white/5 flex items-center justify-center text-sm text-white/50">
                        No image
                      </div>
                    )}

                    <div>
                      <h2 className="font-semibold text-xl">
                        {item.name}
                        {item.stock !== null && item.stock !== undefined && item.stock <= 0 && (
                          <span className="ml-2 inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-600 text-white align-middle">
                            {t("preorderBadge")}
                          </span>
                        )}
                      </h2>

                      {item.selectedSize && (
                        <div className="mt-1">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#D4AF37]/20 text-[#FBF5B7] border border-[#D4AF37]/35">
                            {t("size")}: {item.selectedSize}
                          </span>
                        </div>
                      )}

                      <p className="text-white/60 mt-1 line-clamp-1">{item.description}</p>
                      <p className="font-bold mt-2 text-gold-gradient">{item.price} {t("mad")}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      min="1"
                      max={item.stock !== null && item.stock !== undefined && item.stock > 0 ? item.stock : undefined}
                      value={item.qty}
                      onChange={(e) => updateQty(itemKey, e.target.value)}
                      className="border border-white/20 bg-white/5 rounded-2xl p-3 w-20 text-white text-center focus:border-[rgba(212,175,55,0.5)] outline-none"
                    />

                    <button
                      onClick={() => {
                        trackRemoveFromCart(item);
                        removeFromCart(itemKey);
                      }}
                      className="bg-red-600/80 hover:bg-red-600 text-white px-5 py-3 rounded-2xl transition-colors"
                    >
                      {t("remove")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 rounded-2xl border border-blue-400/40 bg-blue-500/10 px-4 py-3 text-sm text-blue-100">
            {t("advancePaymentNotice")}
          </div>

          <div className="mt-4 glass rounded-3xl p-8 text-white">
            <h2 className="text-2xl font-bold text-gold-gradient">{t("customerInfo")}</h2>

            <div className="grid gap-5 mt-6">
              <input
                type="text"
                placeholder={t("yourName")}
                value={customer.customerName}
                onChange={(e) =>
                  setCustomer({ ...customer, customerName: e.target.value })
                }
                className="border border-white/20 bg-white/5 rounded-2xl p-4 text-white placeholder-white/50 focus:border-[rgba(212,175,55,0.5)] focus:ring-1 focus:ring-[rgba(212,175,55,0.5)] outline-none transition-all"
              />

              <div className="flex items-stretch border border-white/20 bg-white/5 rounded-2xl overflow-hidden focus-within:border-[rgba(212,175,55,0.5)] focus-within:ring-1 focus-within:ring-[rgba(212,175,55,0.5)] transition-all">
                <span className="flex items-center px-4 text-white/50 bg-white/5 border-r border-white/10 select-none">
                  +212
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder={t("yourPhone")}
                  value={customer.customerPhone}
                  maxLength={9}
                  onChange={(e) =>
                    setCustomer({
                      ...customer,
                      customerPhone: e.target.value.replace(/\D/g, "").slice(0, 9),
                    })
                  }
                  className="flex-1 min-w-0 bg-transparent p-4 text-white placeholder-white/50 outline-none"
                />
              </div>

              <textarea
                placeholder={t("yourAddress")}
                value={customer.customerAddress}
                onChange={(e) =>
                  setCustomer({ ...customer, customerAddress: e.target.value })
                }
                className="border border-white/20 bg-white/5 rounded-2xl p-4 text-white placeholder-white/50 focus:border-[rgba(212,175,55,0.5)] focus:ring-1 focus:ring-[rgba(212,175,55,0.5)] outline-none transition-all resize-none"
                rows={3}
              />
            </div>
          </div>

          <div className="mt-8 glass rounded-3xl p-8 text-white">
            <h2 className="text-2xl font-bold text-gold-gradient">{t("orderSummary")}</h2>
            <div className="mt-4 space-y-2 text-lg font-semibold">
              <p>{t("total")} : <span className="text-gold-gradient">{total}{t("mad")}</span></p>
              <p>{t("advanceToPay")} : <span className="text-gold-gradient">200{t("mad")}</span></p>
              <p>{t("remainingToPay")} : <span className="text-gold-gradient">{Math.max(total - 200, 0)}{t("mad")}</span></p>
            </div>

            <div className="mt-6">
              <button
                onClick={handleOrder}
                disabled={loading}
                className="btn-main px-10 py-4 disabled:opacity-60"
              >
                {loading ? t("creatingOrder") : t("payAdvance")}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}