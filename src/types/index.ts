export interface Community {
  id: string;
  name: string;
  email: string;
  logo?: string;
  description?: string;
  status: 'pending' | 'approved' | 'suspended';
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  location: string;
  image?: string;
  registration_link?: string;
  category: string;
  community_id: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
  community?: Community;
}

export interface Ad {
  id: string;
  title: string;
  image_url: string;
  link_url: string;
  position: 'sidebar' | 'inline';
  status: 'active' | 'inactive';
  clicks: number;
  impressions: number;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'community';
  community_id?: string;
  created_at: string;
}

export type EventStatus = 'pending' | 'approved' | 'rejected';
export type CommunityStatus = 'pending' | 'approved' | 'suspended';