'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function ReceiptPage() {
    const params = useParams();
    const orderId = params.orderId as string;
    const [order, setOrder] = useState<any>(null);

    useEffect(() => {
        fetch(`http://localhost:3000/orders/detail/${orderId}`)
            .then(res => res.json())
            .then(data => {
                if (data && data.id) {
                    setOrder(data);
                    setTimeout(() => window.print(), 500);
                }
            })
            .catch(err => console.error("Failed to load receipt:", err));
    }, [orderId]);

    if (!order) return (
        <div className="min-h-screen flex items-center justify-center bg-white">
            <div className="text-center">
                <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-gray-500 font-mono text-sm">Loading Receipt...</p>
            </div>
        </div>
    );

    // Extract the arrays/objects handling the old vs new data model (array vs object containing discount)
    const itemsList = Array.isArray(order.items) ? order.items : (order.items?.products || []);
    const discountAmount = !Array.isArray(order.items) && order.items?.discountAmount ? order.items.discountAmount : 0;

    return (
        <div className="bg-white min-h-screen flex justify-center text-black font-mono p-4">
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page { size: 80mm auto; margin: 0mm; }
                    body { background: white; margin: 0; }
                }
            `}} />

            <div className="w-full max-w-[300px] bg-white text-sm">
                <div className="text-center mb-6">
                    <h1 className="text-xl font-bold uppercase tracking-wider mb-1">Kenya POS</h1>
                    <p className="text-xs text-gray-600">Nyeri, Kenya</p>
                    <p className="text-xs text-gray-600">Tel: +254 700 000 000</p>
                </div>

                <div className="border-t border-b border-dashed border-gray-400 py-2 mb-4 space-y-1">
                    <p className="text-xs"><span className="font-semibold">Receipt:</span> #{order.id.split('-')[0].toUpperCase()}</p>
                    <p className="text-xs"><span className="font-semibold">Date:</span> {new Date(order.createdAt).toLocaleString()}</p>
                    <p className="text-xs"><span className="font-semibold">Cashier:</span> {order.userId.slice(0, 8)}...</p>
                </div>

                <table className="w-full mb-4">
                    <thead>
                        <tr className="border-b border-dashed border-gray-400 text-left text-xs">
                            <th className="pb-1 font-semibold">Item</th>
                            <th className="pb-1 font-semibold text-center">Qty</th>
                            <th className="pb-1 font-semibold text-right">Price</th>
                            <th className="pb-1 font-semibold text-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody className="align-top divide-y divide-dashed divide-gray-200">
                        {itemsList.map((item: any, index: number) => {
                            const qty = item.quantity || 1;
                            const unitPrice = parseFloat(item.price);
                            const amount = unitPrice * qty;
                            return (
                                <tr key={index}>
                                    <td className="py-2 text-xs">
                                        <div className="truncate max-w-[100px] font-medium">{item.name}</div>
                                        {item.barcode && <div className="text-[10px] text-gray-500">{item.barcode}</div>}
                                    </td>
                                    <td className="py-2 text-xs text-center">{qty}</td>
                                    <td className="py-2 text-xs text-right whitespace-nowrap">{unitPrice.toLocaleString()}</td>
                                    <td className="py-2 text-xs text-right whitespace-nowrap">{amount.toLocaleString()}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                <div className="border-t border-dashed border-gray-400 pt-3 mb-6 space-y-2">
                    {discountAmount > 0 && (
                        <div className="flex justify-between text-xs text-gray-600">
                            <span>Discount Given</span>
                            <span>-Ksh {discountAmount.toLocaleString()}</span>
                        </div>
                    )}

                    <div className="flex justify-between font-bold text-base pt-1">
                        <span>TOTAL</span>
                        <span>Ksh {parseFloat(order.totalAmount).toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between text-xs text-gray-600 pt-2 border-t border-gray-200 mt-2">
                        <span>Payment Method</span>
                        <span className="uppercase font-semibold">{order.paymentMethod}</span>
                    </div>

                    {order.paymentMethod === 'M-PESA' && (
                        <div className="flex justify-between text-xs text-gray-600">
                            <span>M-Pesa ID</span>
                            <span className="font-mono">{order.id.split('-')[1]?.toUpperCase().substring(0, 10) || 'PENDING'}</span>
                        </div>
                    )}
                </div>

                <div className="text-center text-xs text-gray-500 mt-8 pb-8 space-y-1 pb-12">
                    <p className="font-semibold text-black">Thank you for shopping with us!</p>
                    <p>Pos System Demo</p>
                    <p>Powered by Kenya POS</p>
                </div>
            </div>
        </div>
    );
}