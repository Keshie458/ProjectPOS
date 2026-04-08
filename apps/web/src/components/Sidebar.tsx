'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth, useUser, UserButton, SignOutButton } from '@clerk/nextjs';
import { Zap, ShoppingCart, Activity, Package, Users, Settings, LogOut } from 'lucide-react';

export default function Sidebar() {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const { orgRole } = useAuth();
    const { user } = useUser();
    const pathname = usePathname();

    const getLinkClass = (path: string) => {
        const isActive = pathname === path;
        return `flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${isActive
            ? 'bg-[#EAF0E8] text-[#176115] font-semibold shadow-lg shadow-[#EAF0E8]/20'
            : 'text-white/60 hover:text-white hover:bg-white/10'
            }`;
    };

    return (
        <aside className="w-56 bg-[#176115] flex flex-col h-[calc(100vh-2rem)] sticky top-4 my-4 ml-4 rounded-3xl shadow-2xl overflow-hidden z-20">
            {/* Shop Branding */}
            <div className="p-5 flex items-center gap-3">
                <div className="bg-[#EAF0E8] p-2 rounded-xl text-[#176115]">
                    <Zap size={20} strokeWidth={2.5} />
                </div>
                <h1 className="text-lg font-bold text-white tracking-tight">KenyaPOS</h1>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 px-3 pt-4 space-y-1">
                <Link href="/dashboard" className={getLinkClass('/dashboard')}>
                    <Activity size={18} /> <span>Dashboard</span>
                </Link>
                <Link href="/" className={getLinkClass('/')}>
                    <ShoppingCart size={18} /> <span>POS Terminal</span>
                </Link>

                {/* ADMIN ONLY: Inventory & Team */}
                {orgRole === 'org:admin' && (
                    <>
                        <div className="pt-6 pb-2 px-4">
                            <p className="text-[10px] font-semibold text-white uppercase tracking-widest">Management</p>
                        </div>
                        <Link href="/inventory" className={getLinkClass('/inventory')}>
                            <Package size={18} /> <span>Inventory</span>
                        </Link>
                        <Link href="/team" className={getLinkClass('/team')}>
                            <Users size={18} /> <span>Team</span>
                        </Link>
                    </>
                )}
            </nav>

            {/* User Profile */}
            <div className="p-4 flex flex-col gap-2">
                <div className="flex items-center gap-3 px-3 py-3 bg-white/5 rounded-xl border border-white/10">
                    {mounted && (
                        <>
                            <UserButton afterSignOutUrl="/" />
                            <div className="flex flex-col overflow-hidden flex-1">
                                <span className="text-sm font-semibold text-white truncate">
                                    {user?.firstName || 'Staff'}
                                </span>
                                <span className="text-[10px] text-[#D5E1D1] font-bold uppercase">
                                    {orgRole === 'org:admin' ? 'Manager' : 'Cashier'}
                                </span>
                            </div>
                        </>
                    )}
                </div>
                {mounted && (
                    <SignOutButton>
                        <button className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition text-sm font-medium border border-transparent" title="Log out">
                            <LogOut size={16} strokeWidth={2.5} />
                            <span>Logout</span>
                        </button>
                    </SignOutButton>
                )}
            </div>
        </aside>
    );
}
