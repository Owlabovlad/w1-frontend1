
import React, { useState, useMemo, useEffect } from 'react';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, TrendingDown, ArrowUpDown, ChevronDown, ChevronRight, Download, FileText, FileSpreadsheet } from 'lucide-react';
import { getOverviewStats, getStreamingTrendsData, getAudioStreamingReport, getPaymentHistory, years, months } from '../lib/mockData';
import type { AudioReportItem, PaymentHistoryItem } from '../types';

// --- Reusable UI Components ---
const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
    {children}
  </div>
);

const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
    <div className={`bg-[#ededed] animate-pulse rounded ${className}`} />
);

const Select: React.FC<{ options: string[]; defaultValue?: string }> = ({ options, defaultValue }) => (
    <div className="relative">
        <select defaultValue={defaultValue} className="appearance-none bg-gray-100 border border-gray-200 text-gray-700 py-2 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-gray-500">
            {options.map(opt => <option key={opt}>{opt}</option>)}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <ChevronDown size={16} />
        </div>
    </div>
);

// --- Dashboard Sub-components ---

const StatCard: React.FC<{ title: string; value: string; change: number; isLoading: boolean; }> = ({ title, value, change, isLoading }) => (
    <Card>
        {isLoading ? (
            <div className="space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
            </div>
        ) : (
            <>
                <h3 className="text-gray-500 font-medium">{title}</h3>
                <p className="text-3xl font-bold text-[#1f0f2e] my-1">{value}</p>
                <div className={`flex items-center text-sm ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {change >= 0 ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />}
                    <span>{Math.abs(change)}% vs last period</span>
                </div>
            </>
        )}
    </Card>
);

const StreamingTrendsChart: React.FC<{ isLoading: boolean }> = ({ isLoading }) => {
    const data = getStreamingTrendsData();

    if (isLoading) {
        return <Skeleton className="h-96 w-full" />;
    }
    
    return (
        <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ededed" />
                <XAxis dataKey="name" tick={{ fill: '#6b7280' }} />
                <YAxis yAxisId="left" tickFormatter={(value) => `${(value as number / 1000)}k`} tick={{ fill: '#6b7280' }} />
                <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => `$${(value as number / 1000)}k`} tick={{ fill: '#6b7280' }} />
                <Tooltip
                    contentStyle={{ backgroundColor: 'white', border: '1px solid #ededed', borderRadius: '0.5rem' }}
                    labelStyle={{ color: '#1f0f2e', fontWeight: 'bold' }}
                />
                <Legend />
                <defs>
                    <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ff5176" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#ff5176" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#663399" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#663399" stopOpacity={0}/>
                    </linearGradient>
                </defs>
                <Area type="monotone" yAxisId="left" dataKey="minutes" name="Minutes Streamed" stroke="#ff5176" fillOpacity={1} fill="url(#colorMinutes)" strokeWidth={2} />
                <Area type="monotone" yAxisId="right" dataKey="revenue" name="Revenue" stroke="#663399" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} />
            </AreaChart>
        </ResponsiveContainer>
    );
};

type SortKeyAudio = keyof Omit<AudioReportItem, 'id' | 'parts' | 'album'>;
const AudioStreamingReportTable: React.FC<{ isLoading: boolean }> = ({ isLoading }) => {
    const data = getAudioStreamingReport();
    const [sortConfig, setSortConfig] = useState<{ key: SortKeyAudio; direction: 'asc' | 'desc' } | null>({ key: 'revenue', direction: 'desc' });
    const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

    const sortedData = useMemo(() => {
        let sortableItems = [...data];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems;
    }, [data, sortConfig]);

    const requestSort = (key: SortKeyAudio) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const toggleRow = (id: number) => {
        const newSet = new Set(expandedRows);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setExpandedRows(newSet);
    };

    const renderHeader = () => {
        const headers: { key: SortKeyAudio; label: string }[] = [
            { key: 'title', label: 'Title' },
            { key: 'timeStreamed', label: 'Time Streamed' },
            { key: 'revenue', label: 'Revenue' },
            { key: 'trend', label: 'Trend' },
            { key: 'published', label: 'Published' },
        ];
        return (
             <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 w-12"></th>
                    {headers.map(({ key, label }) => (
                        <th key={key} scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                            <button onClick={() => requestSort(key)} className="flex items-center gap-1">
                                {label} <ArrowUpDown size={14} />
                            </button>
                        </th>
                    ))}
                </tr>
            </thead>
        );
    };

    if (isLoading) {
        return (
            <div className="space-y-2">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
        )
    }

    return (
         <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
               {renderHeader()}
                <tbody className="bg-white divide-y divide-gray-200">
                    {sortedData.map((item) => (
                        <React.Fragment key={item.id}>
                            <tr className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    {item.parts && (
                                        <button onClick={() => toggleRow(item.id)}>
                                            {expandedRows.has(item.id) ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                        </button>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="font-bold text-[#1f0f2e]">{item.title}</div>
                                    <div className="text-sm text-gray-500">{item.album}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{item.timeStreamed.toLocaleString()} min</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-800">${item.revenue.toFixed(2)}</td>
                                <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${item.trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>{item.trend.toFixed(1)}%</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.published}</td>
                            </tr>
                            {expandedRows.has(item.id) && item.parts?.map(part => (
                                <tr key={part.id} className="bg-gray-50 hover:bg-gray-100">
                                    <td className="px-6 py-3"></td>
                                    <td className="px-6 py-3 whitespace-nowrap pl-12 text-sm text-gray-700">{part.title}</td>
                                    <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-600">{part.timeStreamed.toLocaleString()} min</td>
                                    <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-gray-600">${part.revenue.toFixed(2)}</td>
                                    <td className={`px-6 py-3 whitespace-nowrap text-sm font-medium ${part.trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>{part.trend.toFixed(1)}%</td>
                                    <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500">{part.published}</td>
                                </tr>
                            ))}
                        </React.Fragment>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

type SortKeyPayment = keyof Omit<PaymentHistoryItem, 'id' | 'notes'>;
const PaymentHistoryTable: React.FC<{ isLoading: boolean }> = ({ isLoading }) => {
    const data = getPaymentHistory();
    const [sortConfig, setSortConfig] = useState<{ key: SortKeyPayment; direction: 'asc' | 'desc' } | null>({ key: 'date', direction: 'desc' });

    const sortedData = useMemo(() => {
        let sortableItems = [...data];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                const aValue = sortConfig.key === 'date' ? new Date(a.date).getTime() : a[sortConfig.key];
                const bValue = sortConfig.key === 'date' ? new Date(b.date).getTime() : b[sortConfig.key];
                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems;
    }, [data, sortConfig]);

    const requestSort = (key: SortKeyPayment) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const statusBadge = (status: PaymentHistoryItem['status']) => {
        const base = "px-2 inline-flex text-xs leading-5 font-semibold rounded-full";
        switch (status) {
            case 'Paid': return `${base} bg-green-100 text-green-800`;
            case 'Pending': return `${base} bg-yellow-100 text-yellow-800`;
            case 'Failed': return `${base} bg-red-100 text-red-800`;
        }
    }
    
    if (isLoading) {
         return (
            <div className="space-y-2">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
        )
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                 <thead className="bg-gray-50">
                    <tr>
                         {(['date', 'amount', 'method', 'status', 'notes'] as (SortKeyPayment | 'notes')[]).map(key => (
                            <th key={key} scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                {key === 'notes' ? key : 
                                    <button onClick={() => requestSort(key as SortKeyPayment)} className="flex items-center gap-1">
                                        {key} <ArrowUpDown size={14} />
                                    </button>
                                }
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {sortedData.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{item.date}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-800">${item.amount.toFixed(2)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.method}</td>
                            <td className="px-6 py-4 whitespace-nowrap"><span className={statusBadge(item.status)}>{item.status}</span></td>
                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.notes}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};


// --- Main Dashboard Page ---
export const DashboardPage: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true);
    const stats = getOverviewStats();

    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 1500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="space-y-8">
            {/* Overview Block */}
            <section>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-[#1f0f2e]">Overview</h2>
                    <div className="flex gap-2">
                        <Select options={months} defaultValue="July" />
                        <Select options={years} defaultValue="2024" />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard isLoading={isLoading} title="Total Minutes Streamed" value={stats.totalMinutes.value.toLocaleString()} change={stats.totalMinutes.change} />
                    <StatCard isLoading={isLoading} title="Active Titles" value={stats.activeTitles.value.toString()} change={stats.activeTitles.change} />
                    <StatCard isLoading={isLoading} title="Total Revenue" value={`$${stats.totalRevenue.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} change={stats.totalRevenue.change} />
                </div>
            </section>
            
            {/* Streaming Trends Block */}
            <section>
                 <Card>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-[#1f0f2e]">Streaming Trends</h2>
                        <Select options={years} defaultValue="2024" />
                    </div>
                    <StreamingTrendsChart isLoading={isLoading} />
                 </Card>
            </section>

            {/* Audio Streaming Report Block */}
            <section>
                 <Card>
                    <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
                        <h2 className="text-xl font-bold text-[#1f0f2e]">Audio Streaming Report</h2>
                         <div className="flex items-center gap-2">
                            <Select options={months} defaultValue="July"/>
                            <Select options={years} defaultValue="2024"/>
                            <button className="bg-[#ed3253] text-white font-bold py-2 px-4 rounded-lg hover:bg-opacity-90 transition-colors flex items-center gap-2">
                                <Download size={16}/>
                                CSV
                            </button>
                        </div>
                    </div>
                    <AudioStreamingReportTable isLoading={isLoading}/>
                 </Card>
            </section>

             {/* Payment History Block */}
            <section>
                 <Card>
                    <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
                        <h2 className="text-xl font-bold text-[#1f0f2e]">Payment History</h2>
                         <div className="flex items-center gap-2">
                            <Select options={months} defaultValue="July"/>
                            <Select options={years} defaultValue="2024"/>
                            <div className="relative">
                                <button className="bg-[#ed3253] text-white font-bold py-2 px-4 rounded-lg hover:bg-opacity-90 transition-colors flex items-center gap-2">
                                    <Download size={16}/>
                                    Download
                                    <ChevronDown size={16}/>
                                </button>
                                {/* Dropdown menu can be implemented here */}
                            </div>
                        </div>
                    </div>
                    <PaymentHistoryTable isLoading={isLoading}/>
                 </Card>
            </section>
        </div>
    );
};
