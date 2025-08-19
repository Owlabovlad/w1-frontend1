
export interface AudioReportItem {
  id: number;
  title: string;
  album: string;
  timeStreamed: number;
  revenue: number;
  trend: number;
  published: string;
  parts?: Omit<AudioReportItem, 'parts' | 'album'>[];
}

export interface PaymentHistoryItem {
  id: string;
  date: string;
  amount: number;
  method: string;
  status: 'Paid' | 'Pending' | 'Failed';
  notes: string;
}

export interface User {
  email: string;
  avatarUrl: string;
}
