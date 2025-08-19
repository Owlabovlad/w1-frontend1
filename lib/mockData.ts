
import { AudioReportItem, PaymentHistoryItem, User } from '../types';

export const mockUser: User = {
  email: 'front@owlab.com',
  avatarUrl: 'https://picsum.photos/100/100',
};

export const getOverviewStats = () => ({
  totalMinutes: {
    value: 1234567,
    change: 15.2,
  },
  activeTitles: {
    value: 89,
    change: -2.5,
  },
  totalRevenue: {
    value: 45678.90,
    change: 22.8,
  },
});

export const getStreamingTrendsData = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months.map(month => ({
    name: month,
    minutes: Math.floor(Math.random() * (150000 - 50000 + 1)) + 50000,
    revenue: Math.floor(Math.random() * (5000 - 2000 + 1)) + 2000,
  }));
};

export const getAudioStreamingReport = (): AudioReportItem[] => [
  {
    id: 1,
    title: 'Cosmic Echoes',
    album: 'Galaxy Drifters',
    timeStreamed: 12500,
    revenue: 450.50,
    trend: 12.5,
    published: '2023-05-10',
    parts: [
      { id: 101, title: 'Intro', timeStreamed: 1500, revenue: 50.10, trend: 10.1, published: '2023-05-10' },
      { id: 102, title: 'Verse 1', timeStreamed: 4000, revenue: 150.20, trend: 15.2, published: '2023-05-10' },
      { id: 103, title: 'Outro', timeStreamed: 7000, revenue: 250.20, trend: 11.3, published: '2023-05-10' },
    ],
  },
  {
    id: 2,
    title: 'Oceanic Dreams',
    album: 'Deep Blue',
    timeStreamed: 9800,
    revenue: 320.00,
    trend: -5.2,
    published: '2023-04-22',
  },
  {
    id: 3,
    title: 'Midnight Wanderer',
    album: 'City Lights',
    timeStreamed: 15200,
    revenue: 610.75,
    trend: 25.0,
    published: '2023-03-15',
     parts: [
      { id: 301, title: 'Main Theme', timeStreamed: 10000, revenue: 400.00, trend: 28.1, published: '2023-03-15' },
      { id: 302, title: 'Reprise', timeStreamed: 5200, revenue: 210.75, trend: 20.2, published: '2023-03-15' },
    ],
  },
  {
    id: 4,
    title: 'Forest Whispers',
    album: 'Nature\'s Cradle',
    timeStreamed: 7600,
    revenue: 280.90,
    trend: 8.1,
    published: '2023-06-01',
  },
];

export const getPaymentHistory = (): PaymentHistoryItem[] => [
    { id: 'pay_1', date: '2023-07-01', amount: 1250.50, method: 'Bank Transfer', status: 'Paid', notes: 'June 2023 Royalties' },
    { id: 'pay_2', date: '2023-06-01', amount: 1100.00, method: 'Bank Transfer', status: 'Paid', notes: 'May 2023 Royalties' },
    { id: 'pay_3', date: '2023-05-01', amount: 950.75, method: 'Bank Transfer', status: 'Paid', notes: 'April 2023 Royalties' },
    { id: 'pay_4', date: '2023-08-01', amount: 1300.25, method: 'Bank Transfer', status: 'Pending', notes: 'July 2023 Royalties' },
];

export const years = ['2024', '2023', '2022'];
export const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
