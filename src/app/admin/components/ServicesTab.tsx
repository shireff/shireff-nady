'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Edit, Trash2, Layers } from 'lucide-react';
import { Service } from '@/types';
import GlassEmptyState from '@/components/ui/GlassEmptyState';

interface ServicesTabProps {
    services: Service[];
    onEdit: (service: Service) => void;
    onDelete: (id: string) => void;
}

const ServicesTab: React.FC<ServicesTabProps> = ({ services, onEdit, onDelete }) => {
    const sorted = [...services].sort((a, b) => {
        if (a.locale !== b.locale) return a.locale.localeCompare(b.locale);
        return (a.order ?? 0) - (b.order ?? 0);
    });

    return (
        <motion.div
            key="services"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card overflow-hidden border-white/5 shadow-2xl"
        >
            <table className="w-full text-left">
                <thead className="bg-white/5 border-b border-white/10 text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em]">
                    <tr>
                        <th className="px-8 py-6">Service</th>
                        <th className="px-8 py-6">Language</th>
                        <th className="px-8 py-6">Points</th>
                        <th className="px-8 py-6">Status</th>
                        <th className="px-8 py-6 text-right">Directives</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {sorted.map((service) => (
                        <tr key={service.id} className="hover:bg-white/[0.02] transition-colors group">
                            <td className="px-8 py-6">
                                <div className="flex items-start gap-4">
                                    <span className="text-blue-400 text-[10px] font-black tracking-[0.3em] pt-1">{service.n}</span>
                                    <div>
                                        <p className="font-black text-white group-hover:text-blue-400 transition-colors uppercase tracking-widest">{service.title}</p>
                                        <p className="text-[10px] text-zinc-500 font-bold mt-1 max-w-[420px] line-clamp-2">{service.lead}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-8 py-6">
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                                    {service.locale === 'ar' ? 'AR' : 'EN'}
                                </span>
                            </td>
                            <td className="px-8 py-6">
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                                    {service.points?.length || 0}
                                </span>
                            </td>
                            <td className="px-8 py-6">
                                {service.isActive ? (
                                    <span className="flex items-center gap-2 text-blue-400 text-[9px] font-black uppercase tracking-widest">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                                        LIVE
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-2 text-zinc-600 text-[9px] font-black uppercase tracking-widest">
                                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
                                        HIDDEN
                                    </span>
                                )}
                            </td>
                            <td className="px-8 py-6 text-right">
                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => onEdit(service)}
                                        className="p-3 bg-white/5 hover:bg-blue-600 hover:text-white rounded-xl text-zinc-400 transition-all"
                                    >
                                        <Edit size={16} />
                                    </button>
                                    <button
                                        onClick={() => onDelete(service.id)}
                                        className="p-3 bg-white/5 hover:bg-red-600 hover:text-white rounded-xl text-zinc-400 transition-all"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    {sorted.length === 0 && (
                        <tr>
                            <td colSpan={5} className="px-8 py-20">
                                <GlassEmptyState
                                    title="No services yet"
                                    description="Create the first service to show it on /services and /services/ar."
                                    icon={Layers}
                                    className="bg-transparent border-none shadow-none p-0"
                                />
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </motion.div>
    );
};

export default ServicesTab;
