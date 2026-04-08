'use client';
import { OrganizationProfile } from "@clerk/nextjs";
import Link from 'next/link';
import { useUser, useAuth } from '@clerk/nextjs';
import Sidebar from '@/components/Sidebar';

export default function TeamPage() {
    const { orgRole } = useAuth();
    const { user } = useUser();

    return (
        <div className="min-h-screen bg-[#f0f0f0] flex">
            <Sidebar />

            <main className="flex-1 p-8">
                <header className="mb-8">
                    <h2 className="text-2xl font-bold text-[#0F1B2D]">Team Management</h2>
                    <p className="text-gray-500 text-sm mt-1">Invite cashiers and manage roles for your shop.</p>
                </header>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <OrganizationProfile
                        routing="hash"
                        appearance={{
                            elements: {
                                rootBox: "w-full",
                                card: "shadow-none border-none w-full max-w-none"
                            }
                        }} />
                </div>
            </main>
        </div>
    );
}