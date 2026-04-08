'use client';
import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { DollarSign, ShoppingBag, CreditCard, Activity, Search, AlertTriangle, TrendingUp } from 'lucide-react';
import Sidebar from '@/components/Sidebar';

export default function DashboardPage() {
    const { orgId, orgRole, isLoaded } = useAuth();
    const { user } = useUser();
    const [sales, setSales] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [products, setProducts] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        if (!isLoaded || !orgId) return;

        Promise.all([
            fetch(`http://localhost:3000/orders/${orgId}`).then(res => res.json()),
            fetch(`http://localhost:3000/products/${orgId}`).then(res => res.json())
        ])
            .then(([ordersData, productsData]) => {
                const orderItems = Array.isArray(ordersData) ? ordersData : (ordersData?.data ?? []);
                const productItems = Array.isArray(productsData) ? productsData : (productsData?.data ?? []);
                setSales(orderItems);
                setProducts(productItems);
                setIsLoading(false);
            })
            .catch(err => {
                console.error("Failed to load dashboard data", err);
                setSales([]);
                setProducts([]);
                setIsLoading(false);
            });
    }, [isLoaded, orgId]);

    const safeSales = Array.isArray(sales) ? sales : [];
    const totalRevenue = safeSales.reduce((sum, order) => sum + parseFloat(order.totalAmount || "0"), 0);
    const totalOrders = safeSales.length;
    const averageOrder = totalOrders > 0 ? (totalRevenue / totalOrders) : 0;

    const lowStockItems = products.filter(p => p.stockQty <= 5);
    const filteredSales = safeSales.filter(order =>
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-[#D5E1D1] flex">
            <Sidebar />

            <main className="flex-1 p-8">
                <header className="mb-8">
                    <h2 className="text-2xl font-bold text-[#176115]">
                        Welcome back, {user?.firstName || 'Shop Owner'}! 👋
                    </h2>
                    <p className="text-gray-500 text-sm mt-1">Here is what is happening in your shop today.</p>
                </header>

                {isLoading ? (
                    <div className="text-gray-500">Loading your analytics...</div>
                ) : (
                    <>
                        {/* Top Metrics Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                                <div className="bg-[#EAF0E8] p-4 rounded-xl text-[#176115]"><DollarSign size={24} /></div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Revenue</p>
                                    <p className="text-2xl font-bold text-[#176115]">Ksh {totalRevenue.toLocaleString()}</p>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                                <div className="bg-[#176115]/10 p-4 rounded-xl text-[#176115]"><ShoppingBag size={24} /></div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Orders</p>
                                    <p className="text-2xl font-bold text-[#176115]">{totalOrders}</p>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                                <div className="bg-[#EAF0E8] p-4 rounded-xl text-[#176115]"><TrendingUp size={24} /></div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Average Order</p>
                                    <p className="text-2xl font-bold text-[#176115]">Ksh {averageOrder.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                                </div>
                            </div>
                        </div>

                        {/* Low Stock Alert Banner */}
                        {lowStockItems.length > 0 && (
                            <div className="mb-8 bg-red-50 border border-red-200 rounded-2xl p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <AlertTriangle className="text-red-600" size={22} />
                                    <h3 className="text-base font-bold text-red-800">Low Stock Warnings</h3>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                    {lowStockItems.map(item => (
                                        <div key={item.id} className="bg-white p-3 rounded-xl border border-red-100 flex justify-between items-center shadow-sm">
                                            <span className="font-medium text-gray-800 truncate pr-2 text-sm">{item.name}</span>
                                            <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap">
                                                {item.stockQty} left
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Recent Transactions Table */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <h3 className="text-lg font-bold text-[#176115]">Recent Transactions</h3>
                                <div className="relative w-full sm:w-72">
                                    <Search className="absolute left-3.5 top-2.5 text-gray-400" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search Order ID or Method..."
                                        className="pl-11 pr-4 py-2 w-full border border-gray-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#176115] focus:border-transparent text-sm text-[#176115]"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50/80 text-xs text-gray-400 uppercase tracking-wider">
                                        <th className="p-4 font-semibold">Order ID</th>
                                        <th className="p-4 font-semibold">Time</th>
                                        <th className="p-4 font-semibold">Items</th>
                                        <th className="p-4 font-semibold">Method</th>
                                        <th className="p-4 font-semibold">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {filteredSales.length === 0 ? (
                                        <tr><td colSpan={5} className="p-10 text-center text-gray-400 text-sm">No sales yet. Get to selling!</td></tr>
                                    ) : (
                                        filteredSales.slice(0, 10).map((order) => {
                                            const formattedTime = new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

                                            return (
                                                <tr key={order.id} className="hover:bg-gray-50/50 transition">
                                                    <td className="p-4 text-gray-500 font-mono text-sm">#{order.id.slice(0, 8)}</td>
                                                    <td className="p-4 text-gray-500 text-sm" suppressHydrationWarning>{formattedTime}</td>
                                                    <td className="p-4 text-gray-500 text-sm">{order.items.length} items</td>
                                                    <td className="p-4">
                                                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${order.paymentMethod === 'CASH'
                                                            ? 'bg-[#176115]/10 text-[#176115]'
                                                            : 'bg-[#EAF0E8] text-[#176115]'
                                                            }`}>
                                                            {order.paymentMethod}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 font-bold text-[#176115] text-sm">Ksh {parseFloat(order.totalAmount).toLocaleString()}</td>
                                                </tr>
                                            )
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}