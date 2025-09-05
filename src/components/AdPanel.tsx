import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Ad } from '../types';
import { ExternalLink } from 'lucide-react';

interface AdPanelProps {
  position: 'sidebar' | 'inline';
}

const AdPanel: React.FC<AdPanelProps> = ({ position }) => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAds();
  }, [position]);

  const fetchAds = async () => {
    try {
      const { data, error } = await supabase
        .from('ads')
        .select('*')
        .eq('position', position)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAds(data || []);
    } catch (error) {
      console.error('Error fetching ads:', error);
    } finally {
      setLoading(false);
    }
  };

  const trackClick = async (adId: string) => {
    try {
      await supabase
        .from('ads')
        .update({ clicks: ads.find(ad => ad.id === adId)?.clicks + 1 || 1 })
        .eq('id', adId);
    } catch (error) {
      console.error('Error tracking click:', error);
    }
  };

  const trackImpression = async (adId: string) => {
    try {
      await supabase
        .from('ads')
        .update({ impressions: ads.find(ad => ad.id === adId)?.impressions + 1 || 1 })
        .eq('id', adId);
    } catch (error) {
      console.error('Error tracking impression:', error);
    }
  };

  if (loading || ads.length === 0) return null;

  return (
    <div className={`space-y-4 ${position === 'sidebar' ? 'w-full' : 'my-8'}`}>
      <div className="text-xs text-gray-500 text-center mb-2">Advertisement</div>
      {ads.slice(0, position === 'sidebar' ? 3 : 1).map((ad) => (
        <div
          key={ad.id}
          className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
          onLoad={() => trackImpression(ad.id)}
        >
          <a
            href={ad.link_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackClick(ad.id)}
            className="block group"
          >
            <div className="relative">
              <img
                src={ad.image_url}
                alt={ad.title}
                className="w-full h-32 object-cover group-hover:opacity-90 transition-opacity"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center">
                <ExternalLink className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
            <div className="p-3">
              <h4 className="font-medium text-sm text-gray-900 group-hover:text-blue-600 transition-colors">
                {ad.title}
              </h4>
            </div>
          </a>
        </div>
      ))}
    </div>
  );
};

export default AdPanel;