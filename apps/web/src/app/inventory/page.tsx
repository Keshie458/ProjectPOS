'use client';
import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, X, ScanLine, Search } from 'lucide-react';
import Link from 'next/link';
import { BarcodeScanner } from '@/components/BarcodeScanner';
import { useUser, useAuth } from '@clerk/nextjs';
import Sidebar from '@/components/Sidebar';

export default function InventoryPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { orgId, orgRole, isLoaded } = useAuth();
  const tenantId = orgId;
  const { user } = useUser();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const [formData, setFormData] = useState({ name: '', brand: '', price: '', stockQty: '', barcode: '' });

  useEffect(() => {
    if (!isLoaded || !orgId) return;
    fetch(`http://localhost:3000/products/${orgId}`)
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error("Failed to load inventory", err));
  }, [isLoaded, orgId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: formData.name,
      brand: formData.brand,
      price: formData.price,
      stockQty: parseInt(formData.stockQty),
      barcode: formData.barcode,
      tenantId: tenantId
    };

    try {
      if (isEditMode && currentEditId) {
        const res = await fetch(`http://localhost:3000/products/${currentEditId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const updatedItem = await res.json();
          const itemToUpdate = Array.isArray(updatedItem) ? updatedItem[0] : updatedItem;
          setProducts(products.map(p => p.id === currentEditId ? itemToUpdate : p));
        }
      } else {
        const res = await fetch('http://localhost:3000/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const newProduct = await res.json();
          const addedItem = Array.isArray(newProduct) ? newProduct[0] : newProduct;
          setProducts([...products, addedItem]);
        }
      }
      closeModal();
    } catch (error) {
      console.error("Error saving product:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`http://localhost:3000/products/${id}`, { method: 'DELETE' });
      if (res.ok) setProducts(products.filter(p => p.id !== id));
    } catch (error) {
      console.error("Failed to delete", error);
    }
  };

  const openEditModal = (product: any) => {
    setIsEditMode(true);
    setCurrentEditId(product.id);
    setFormData({
      name: product.name,
      brand: product.brand || '',
      price: product.price,
      stockQty: product.stockQty.toString(),
      barcode: product.barcode || ''
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setCurrentEditId(null);
    setFormData({ name: '', brand: '', price: '', stockQty: '', barcode: '' });
  };

  const filteredProducts = products.filter(product => {
    const searchLower = searchTerm.toLowerCase();
    const matchesName = product.name.toLowerCase().includes(searchLower);
    const matchesBarcode = product.barcode && product.barcode.includes(searchLower);
    const matchesBrand = product.brand && product.brand.toLowerCase().includes(searchLower);
    return matchesName || matchesBarcode || matchesBrand;
  });

  return (
    <div className="min-h-screen bg-[#D5E1D1] flex">
      <Sidebar />

      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-[#176115]">Inventory Management</h2>
            <p className="text-gray-500 text-sm mt-1">Manage your products, pricing, and stock levels.</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-72">
              <Search className="absolute left-3.5 top-2.5 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search name, brand, barcode..."
                className="pl-11 pr-4 py-2.5 w-full bg-white border border-gray-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#176115] focus:border-transparent text-sm shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button onClick={() => setIsModalOpen(true)} className="bg-[#176115] text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-[#316F2A] transition shadow-sm">
              <Plus size={18} strokeWidth={2.5} /> Add Product
            </button>
          </div>
        </header>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/80 border-b text-xs text-gray-400 uppercase tracking-wider">
                <th className="p-4 font-semibold">Product Name</th>
                <th className="p-4 font-semibold">Brand</th>
                <th className="p-4 font-semibold">Barcode</th>
                <th className="p-4 font-semibold">Price (Ksh)</th>
                <th className="p-4 font-semibold">Stock Qty</th>
                <th className="p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredProducts.length === 0 ? (
                <tr><td colSpan={6} className="p-10 text-center text-gray-400 text-sm">No products match your search.</td></tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50/50 transition">
                    <td className="p-4 font-semibold text-[#176115] text-sm">{product.name}</td>
                    <td className="p-4 text-gray-500 text-sm">{product.brand || '-'}</td>
                    <td className="p-4 text-gray-400 font-mono text-xs">{product.barcode || 'N/A'}</td>
                    <td className="p-4 text-[#176115] font-medium text-sm">{parseFloat(product.price).toLocaleString()}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${product.stockQty > 5 ? 'bg-[#EAF0E8] text-[#176115]' : 'bg-red-50 text-red-600'}`}>
                        {product.stockQty} in stock
                      </span>
                    </td>
                    <td className="p-4 flex gap-2">
                      <button onClick={() => openEditModal(product)} className="text-gray-400 hover:text-[#176115] transition p-1.5 rounded-lg hover:bg-gray-100">
                        <Edit size={16} />
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="text-gray-400 hover:text-red-600 transition p-1.5 rounded-lg hover:bg-red-50">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-7 max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold text-[#176115]">{isEditMode ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition"><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Product Name</label>
                <input
                  type="text" required
                  className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#176115] focus:border-transparent text-sm text-[#176115]"
                  placeholder="e.g. USB-C Cable"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Brand (Optional)</label>
                <input
                  type="text"
                  className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#176115] focus:border-transparent text-sm text-[#176115]"
                  placeholder="e.g. Oraimo"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Barcode</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#176115] focus:border-transparent text-sm text-[#176115]"
                    placeholder="Scan or type..."
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setIsScannerOpen(true)}
                    className="bg-[#176115]/10 text-[#176115] p-2.5 rounded-xl hover:bg-[#176115]/20 transition"
                    title="Open Camera"
                  >
                    <ScanLine size={18} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Price (Ksh)</label>
                  <input
                    type="number" required min="0" step="0.01"
                    className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#176115] focus:border-transparent text-sm text-[#176115]"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Stock Qty</label>
                  <input
                    type="number" required min="0"
                    className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#176115] focus:border-transparent text-sm text-[#176115]"
                    value={formData.stockQty}
                    onChange={(e) => setFormData({ ...formData, stockQty: e.target.value })}
                  />
                </div>
              </div>
              <button type="submit" className="w-full bg-[#176115] text-white font-bold py-3 rounded-xl hover:bg-[#316F2A] transition mt-2 shadow-sm">
                {isEditMode ? 'Update Product' : 'Save Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Camera Overlay */}
      {isScannerOpen && (
        <BarcodeScanner
          onDetected={(code) => {
            setFormData({ ...formData, barcode: code });
            setIsScannerOpen(false);
          }}
          onClose={() => setIsScannerOpen(false)}
        />
      )}
    </div>
  );
}