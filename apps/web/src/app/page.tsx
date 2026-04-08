'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Loader2, CheckCircle, ScanLine, Banknote, Smartphone, ArrowRight, Minus, Plus } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { BarcodeScanner } from '@/components/BarcodeScanner';
import { useUser, useAuth } from '@clerk/nextjs';
import Sidebar from '@/components/Sidebar';

interface Product {
  id: string;
  name: string;
  brand?: string;
  price: string;
  stockQty: number;
  barcode?: string;
}

interface CartItem extends Product {
  quantity: number;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { orgId, orgRole, userId, isLoaded } = useAuth();
  const tenantId = orgId;
  const [checkoutStatus, setCheckoutStatus] = useState<'idle' | 'waiting' | 'success'>('idle');
  const [currentOrderId, setCurrentOrderId] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const { user } = useUser();
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [discountType, setDiscountType] = useState<'FLAT' | 'PERCENT'>('FLAT');

  useEffect(() => {
    if (!isLoaded || !orgId) return;
    fetch(`http://localhost:3000/products/${orgId}`)
      .then(res => {
        if (!res.ok) throw new Error(`API returned ${res.status}: ${res.statusText}`);
        return res.json();
      })
      .then(data => {
        const items = Array.isArray(data) ? data : (data?.data ?? []);
        setProducts(items);
      })
      .catch(err => {
        console.error("Failed to load products:", err);
        setProducts([]);
      });
  }, [isLoaded, orgId]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const incrementItem = (productId: string) => {
    setCart((prev) =>
      prev.map(item =>
        item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decrementItem = (productId: string) => {
    setCart((prev) =>
      prev
        .map(item =>
          item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  // Calculated totals with smart discount
  const subtotal = cart.reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0);
  let calculatedDiscountAmount = 0;
  if (discountType === 'FLAT') {
    calculatedDiscountAmount = discountValue;
  } else if (discountType === 'PERCENT') {
    calculatedDiscountAmount = subtotal * (discountValue / 100);
  }
  const finalTotal = Math.max(0, subtotal - calculatedDiscountAmount);

  const handleCheckout = async () => {
    if (cart.length === 0) return alert("Cart is empty!");
    const phoneNumber = prompt("Enter Customer M-Pesa Number (e.g., 254712345678)");
    if (!phoneNumber) return;

    const orderId = "order-" + Math.floor(Math.random() * 1000000);
    setCurrentOrderId(orderId);
    setCheckoutStatus('waiting');

    try {
      const response = await fetch('http://localhost:3000/mpesa/stk-push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: tenantId,
          amount: finalTotal,
          phone: phoneNumber,
          orderId: orderId
        }),
      });

      const data = await response.json();
      if (data.ResponseCode !== "0") {
        alert("Daraja Sandbox Issue: " + (data.message || "M-Pesa push failed to send. \n\nYou can still use the Simulate Payment Success button!"));
      }
    } catch (error) {
      console.error("Checkout failed:", error);
      alert("Daraja Sandbox Issue: M-Pesa connection failed.\n\nYou can still use the Simulate Payment Success button to test the flow!");
    }
  };

  const processOrder = async (method: 'M-PESA' | 'CASH') => {
    // Build items with quantity for the backend
    const orderItems = cart.map(item => ({
      id: item.id,
      name: item.name,
      brand: item.brand,
      price: item.price,
      barcode: item.barcode, // Let's send the barcode for the receipt
      quantity: item.quantity,
    }));

    const orderPayload = {
      tenantId: orgId,
      userId: userId,
      totalAmount: finalTotal,
      paymentMethod: method,
      status: 'completed',
      discountAmount: calculatedDiscountAmount, // Saved for Receipt
      discountType: discountType, // Saved for Receipt
      items: orderItems,
    };

    try {
      const response = await fetch('http://localhost:3000/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      if (response.ok) {
        const savedOrder = await response.json();
        setCompletedOrderId(savedOrder.id);
        setCheckoutStatus('success');
      } else {
        alert("Failed to save order to the database.");
      }
    } catch (error) {
      console.error("Failed to save order", error);
    }
  };

  const filteredProducts = products.filter(p => {
    const term = searchTerm.toLowerCase();
    return (
      p.name.toLowerCase().includes(term) ||
      (p.brand && p.brand.toLowerCase().includes(term))
    );
  });

  return (
    <div className="min-h-screen bg-[#f0f0f0] flex">
      <Sidebar />

      <main className="flex-1 p-6">
        {/* Top Search Bar */}
        <header className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search products, SKU or barcode..."
                className="pl-11 pr-4 py-2.5 w-full bg-white border border-gray-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#83A77B] focus:border-transparent text-sm shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              onClick={() => setIsScanning(true)}
              className="bg-white border border-gray-400 text-gray-600 p-2.5 rounded-xl hover:border-[#83A77B] hover:text-[#176115] transition-all shadow-sm"
              title="Scan Barcode"
            >
              <ScanLine size={20} />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-12 gap-5">
          {/* Product Grid */}
          <div className="col-span-8">
            <div className="grid grid-cols-4 gap-4">
              {filteredProducts.map((p: any) => (
                <ProductCard key={p.id} product={p} onAdd={addToCart} />
              ))}
            </div>
          </div>

          {/* Cart Panel — Lime Green Gradient */}
          <div className="col-span-4 rounded-2xl flex flex-col h-[85vh] overflow-hidden shadow-lg"
            style={{ background: 'linear-gradient(180deg, #EAF0E8 0%, #83A77B 100%)' }}>

            {/* Cart Header */}
            <div className="p-5 pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-bold text-[#176115]">Current</h3>
                  <h3 className="text-2xl font-bold text-[#176115]">Order</h3>
                </div>
                {cart.length > 0 && (
                  <button
                    onClick={() => { setCart([]); setDiscountValue(0); setDiscountType('FLAT'); }}
                    className="text-xs font-bold text-[#176115] bg-white/60 border border-[#176115]/10 px-3 py-1.5 rounded-lg hover:bg-white transition"
                  >
                    Clear Cart
                  </button>
                )}
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-5 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center mt-16">
                  <p className="text-[#176115]/40 text-sm font-medium">No items added yet</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 bg-white/50 backdrop-blur-sm rounded-xl p-3 border border-white/60">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-[8px] text-gray-400 font-bold shrink-0 border border-gray-100">
                      IMG
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#176115] truncate">{item.name}</p>
                      {item.brand && <p className="text-[10px] text-[#176115]/50">{item.brand}</p>}
                    </div>
                    <span className="font-bold text-sm text-[#176115] whitespace-nowrap">
                      Ksh {(parseFloat(item.price) * item.quantity).toLocaleString()}
                    </span>
                    {/* Quantity Controls */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); decrementItem(item.id); }}
                        className="w-7 h-7 bg-[#176115]/10 text-[#176115] rounded-lg flex items-center justify-center hover:bg-[#176115]/20 transition"
                      >
                        <Minus size={14} strokeWidth={2.5} />
                      </button>
                      <span className="w-6 text-center text-sm font-bold text-[#176115]">{item.quantity}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); incrementItem(item.id); }}
                        className="w-7 h-7 bg-[#176115]/10 text-[#176115] rounded-lg flex items-center justify-center hover:bg-[#176115]/20 transition"
                      >
                        <Plus size={14} strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Summary */}
            <div className="p-5 pt-3 space-y-2">
              <div className="flex justify-between text-sm text-[#176115]/70">
                <span>Subtotal</span>
                <span className="font-medium">Ksh {subtotal.toLocaleString()}</span>
              </div>

              {/* Discount Toggle */}
              <div className="flex justify-between items-center text-sm text-[#176115]/70">
                <span>Discount</span>
                <div className="flex items-center bg-white/60 border border-[#176115]/10 rounded-lg overflow-hidden">
                  <input
                    type="number"
                    min="0"
                    max={discountType === 'PERCENT' ? "100" : undefined}
                    className="w-16 p-1.5 text-right text-sm bg-transparent focus:outline-none text-[#176115]"
                    value={discountValue || ''}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                    placeholder="0"
                  />
                  <button
                    onClick={() => {
                      setDiscountType(discountType === 'FLAT' ? 'PERCENT' : 'FLAT');
                      setDiscountValue(0);
                    }}
                    className="px-2.5 py-1.5 text-xs font-bold text-[#176115] bg-white/80 border-l border-[#176115]/10 hover:bg-white transition"
                  >
                    {discountType === 'FLAT' ? 'Ksh' : '%'}
                  </button>
                </div>
              </div>

              {discountType === 'PERCENT' && discountValue > 0 && (
                <div className="text-right text-xs text-[#176115]/60 italic">
                  (-Ksh {calculatedDiscountAmount.toLocaleString()})
                </div>
              )}

              <div className="flex justify-between items-center pt-2 border-t border-[#176115]/10">
                <span className="font-bold text-[#176115]">Total</span>
                <span className="text-2xl font-bold text-[#176115]">Ksh {finalTotal.toLocaleString()}</span>
              </div>

              {/* Payment Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-3">
                <button
                  onClick={() => processOrder('CASH')}
                  disabled={cart.length === 0}
                  className="flex flex-col items-center gap-1 bg-white/60 border border-[#176115]/10 text-[#176115] font-bold py-3 rounded-xl hover:bg-white transition disabled:opacity-30"
                >
                  <Banknote size={20} />
                  <span className="text-xs">Cash</span>
                </button>
                <button
                  onClick={handleCheckout}
                  disabled={cart.length === 0}
                  className="flex flex-col items-center gap-1 bg-white/60 border border-[#176115]/10 text-[#176115] font-bold py-3 rounded-xl hover:bg-white transition disabled:opacity-30"
                >
                  <Smartphone size={20} />
                  <span className="text-xs">M-Pesa</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Checkout Modal */}
      {checkoutStatus !== 'idle' && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl">

            {checkoutStatus === 'waiting' && (
              <div className="flex flex-col items-center space-y-4">
                <div className="w-16 h-16 bg-[#83A77B]/20 rounded-full flex items-center justify-center">
                  <Loader2 className="animate-spin text-[#176115]" size={32} />
                </div>
                <h3 className="text-xl font-bold text-[#176115]">Waiting for PIN...</h3>
                <p className="text-gray-500 text-sm">Ask the customer to check their phone and enter their M-Pesa PIN.</p>

                <button
                  onClick={() => processOrder('M-PESA')}
                  className="mt-4 w-full bg-[#176115] text-white font-bold py-3 rounded-xl hover:bg-[#316F2A] transition"
                >
                  Simulate Payment Success
                </button>
              </div>
            )}

            {checkoutStatus === 'success' && (
              <div className="flex flex-col items-center space-y-4">
                <div className="w-20 h-20 bg-[#83A77B] text-[#176115] rounded-full flex items-center justify-center mb-2 shadow-lg shadow-[#83A77B]/30">
                  <CheckCircle size={44} />
                </div>
                <h3 className="text-2xl font-bold text-[#176115]">Payment Successful!</h3>

                <button
                  onClick={() => window.open(`/receipt/${completedOrderId}`, '_blank')}
                  className="mt-4 w-full bg-[#176115] text-white font-bold py-3.5 rounded-xl hover:bg-[#316F2A] transition flex items-center justify-center gap-2"
                >
                  Print Receipt <ArrowRight size={16} />
                </button>

                <button
                  onClick={() => {
                    setCart([]);
                    setDiscountValue(0);
                    setDiscountType('FLAT');
                    setCheckoutStatus('idle');
                    setCompletedOrderId(null);
                  }}
                  className="w-full bg-gray-100 text-gray-600 font-bold py-3 rounded-xl hover:bg-gray-200 transition"
                >
                  Start New Sale
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Barcode Scanner Overlay */}
      {isScanning && (
        <BarcodeScanner
          onDetected={(barcode) => {
            setSearchTerm(barcode);
            setIsScanning(false);
          }}
          onClose={() => setIsScanning(false)}
        />
      )}
    </div>
  );
}