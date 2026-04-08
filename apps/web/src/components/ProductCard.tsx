import { Plus } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  brand?: string;
  price: string;
  stockQty: number;
}

export function ProductCard({ product, onAdd }: { product: Product, onAdd: (p: Product) => void }) {
  return (
    <div
      className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-lg hover:border-[#176115]/40 transition-all duration-200 cursor-pointer group"
      onClick={() => onAdd(product)}
    >
      <div className="h-28 bg-gray-50 rounded-xl mb-3 flex items-center justify-center text-gray-300 border border-gray-100">
        <span className="text-[10px] uppercase font-bold tracking-wider">No Image</span>
      </div>
      <h3 className="font-semibold text-gray-800 truncate text-sm">{product.name}</h3>
      {product.brand && <p className="text-xs text-gray-400 truncate">{product.brand}</p>}
      <div className="flex justify-between items-center mt-2">
        <span className="text-[#176115] font-bold text-sm">Ksh {parseFloat(product.price).toLocaleString()}</span>
        <button className="bg-[#176115] text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110 shadow-sm">
          <Plus size={16} strokeWidth={2.5} />
        </button>
      </div>
      <p className={`text-[10px] mt-1.5 font-medium ${product.stockQty > 5 ? 'text-gray-400' : 'text-red-500'}`}>
        {product.stockQty > 5 ? `${product.stockQty} in stock` : `⚠ ${product.stockQty} left`}
      </p>
    </div>
  );
}