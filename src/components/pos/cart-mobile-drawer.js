"use client";

/**
 * File ini dibuat untuk: Menyediakan bar Keranjang Pesanan fixed-bottom terpadu (mobile & desktop) beserta modal/drawer keranjang POS.
 * Hubungan modul: Dirender oleh POSLayout dan membungkus CartPanel untuk tampilan mobile maupun desktop agar sinkron dan hemat ruang layar.
 */

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Modal from "@/components/ui/modal";
import CartPanel from "./cart-panel";
import { formatRupiah } from "@/lib/format";

const emptySubscribe = () => () => {};

/**
 * Komponen bar ringkasan keranjang fixed-bottom (selalu menempel di bawah layar tanpa menghalangi sidebar kiri desktop)
 * serta drawer/modal keranjang untuk mengedit item, catatan, dan lanjut ke checkout.
 * @param {object} props Status drawer, ringkasan totalItems/totalAmount, cartPulseKey animasi, dan handler keranjang.
 * @returns {JSX.Element} Bar keranjang fixed-bottom beserta drawer/modal keranjang.
 */
export default function CartMobileDrawer({
  isOpen,
  onOpen,
  onClose,
  cart,
  totalItems,
  totalAmount,
  cartPulseKey = 0,
  onUpdateQuantity,
  onUpdateNotes,
  onRemove,
  onClearCart,
  onProceedToCheckout,
}) {
  const hasItems = totalItems > 0;
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Render bar ke document.body via Portal agar bebas containing-block animasi parent
  const fixedBottomBar = isClient
    ? createPortal(
        <div className="fixed bottom-[64px] md:bottom-0 left-0 md:left-[240px] right-0 z-30 px-3 sm:px-6 lg:px-8 pb-3 pt-2 pointer-events-none">
          <div className="max-w-7xl mx-auto">
            <button
              key={`fixed-cart-bar-${cartPulseKey}`}
              type="button"
              onClick={onOpen}
              className={`w-full min-h-[54px] pointer-events-auto py-2.5 px-4 sm:px-5 rounded-2xl font-extrabold text-xs shadow-2xl shadow-[#2C1D11]/20 flex items-center justify-between gap-3 border transition-all active:scale-[0.99] cursor-pointer ${
                hasItems
                  ? "bg-[#8B5E34] hover:bg-[#6F4824] text-white border-[#DEB887]/70"
                  : "bg-white/95 hover:bg-[#FAF6F0] backdrop-blur-xl text-[#2C1D11] border-[#DEB887]"
              } ${cartPulseKey > 0 ? "animate-cart-pulse" : ""}`}
              aria-label="Buka keranjang pesanan"
            >
              {/* Kiri: Ikon Keranjang & Ringkasan Item */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-black ${
                      hasItems
                        ? "bg-white/20 text-white"
                        : "bg-[#FAF6F0] border border-[#DEB887]/60 text-[#8B5E34]"
                    }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                  {hasItems && (
                    <span
                      key={totalItems}
                      className="absolute -top-1.5 -right-1.5 px-1.5 py-0.2 bg-emerald-500 text-white font-mono tabular-nums text-[10px] font-black rounded-full border border-white animate-badge-pop"
                    >
                      {totalItems}
                    </span>
                  )}
                </div>

                <div className="text-left min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`font-bold text-xs sm:text-sm ${hasItems ? "text-white" : "text-[#2C1D11]"}`}>
                      Keranjang Pesanan
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono tabular-nums font-bold ${
                        hasItems
                          ? "bg-emerald-500/25 text-emerald-100 border border-emerald-300/40"
                          : "bg-[#FAF6F0] text-[#6B4F35] border border-[#DEB887]/60"
                      }`}
                    >
                      {totalItems} item
                    </span>
                  </div>
                  <span className={`block text-[11px] font-mono tabular-nums font-bold mt-0.5 ${hasItems ? "text-amber-100" : "text-[#6B4F35]"}`}>
                    Total: {formatRupiah(totalAmount)}
                  </span>
                </div>
              </div>

              {/* Kanan: Tombol Utama Lihat Keranjang / Checkout */}
              <span
                className={`px-3.5 sm:px-4 py-2 rounded-xl font-extrabold text-[11px] sm:text-xs shrink-0 shadow-xs whitespace-nowrap transition-colors ${
                  hasItems
                    ? "bg-white text-[#8B5E34]"
                    : "bg-[#8B5E34] text-white"
                }`}
              >
                Lihat Keranjang / Checkout &rarr;
              </span>
            </button>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <>
      {fixedBottomBar}

      {/* Cart Drawer / Modal Terpadu (Mobile & Desktop via Portal Modal agar selalu center viewport) */}
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        zIndex="z-50"
        backdropClassName="bg-[#2C1D11]/45 backdrop-blur-md"
      >
        <div className="relative w-full max-w-lg bg-white/95 backdrop-blur-2xl border border-[#DEB887] rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-cart-drawer-up sm:animate-modal-scale text-[#2C1D11]">
          <div className="flex-1 overflow-hidden flex flex-col">
            <CartPanel
              cart={cart}
              totalItems={totalItems}
              totalAmount={totalAmount}
              cartPulseKey={cartPulseKey}
              onUpdateQuantity={onUpdateQuantity}
              onUpdateNotes={onUpdateNotes}
              onRemove={onRemove}
              onClearCart={onClearCart}
              onProceedToCheckout={onProceedToCheckout}
              onClose={onClose}
              isMobile={true}
            />
          </div>
        </div>
      </Modal>
    </>
  );
}
