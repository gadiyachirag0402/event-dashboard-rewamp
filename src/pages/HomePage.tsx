import React, { useState, useEffect } from 'react';
import HeroSection from '../components/HeroSection';
import EventGrid from '../components/EventGrid';
import FilterPanel from '../components/FilterPanel';
import AdPanel from '../components/AdPanel';
import { supabase } from '../lib/supabase';
import { Event } from '../types';

const HomePage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  const [filters, setFilters] = useState({
    category: '',
    location: '',
    dateRange: '',
    status: '',
  });

  const [searchFilters, setSearchFilters] = useState({
    keyword: '',
    location: '',
    date: '',
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [events, filters, searchFilters]);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('events')
        .select(`
          *,
          community:communities(*)
        `)
        .eq('status', 'approved')
        .order('date', { ascending: true });

      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...events];

    // Apply search filters
    if (searchFilters.keyword) {
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchFilters.keyword.toLowerCase()) ||
        event.description.toLowerCase().includes(searchFilters.keyword.toLowerCase())
      );
    }

    if (searchFilters.location) {
      filtered = filtered.filter(event =>
        event.location.toLowerCase().includes(searchFilters.location.toLowerCase()) ||
        event.venue.toLowerCase().includes(searchFilters.location.toLowerCase())
      );
    }

    if (searchFilters.date) {
      filtered = filtered.filter(event =>
        event.date === searchFilters.date
      );
    }

    // Apply panel filters
    if (filters.category) {
      filtered = filtered.filter(event => event.category === filters.category);
    }

    if (filters.location) {
      filtered = filtered.filter(event =>
        event.location.toLowerCase().includes(filters.location.toLowerCase()) ||
        event.venue.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    if (filters.dateRange) {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      filtered = filtered.filter(event => {
        const eventDate = new Date(event.date);
        
        switch (filters.dateRange) {
          case 'today':
            return eventDate.toDateString() === today.toDateString();
          case 'tomorrow':
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            return eventDate.toDateString() === tomorrow.toDateString();
          case 'this_week':
            const weekEnd = new Date(today);
            weekEnd.setDate(weekEnd.getDate() + 7);
            return eventDate >= today && eventDate <= weekEnd;
          case 'next_week':
            const nextWeekStart = new Date(today);
            nextWeekStart.setDate(nextWeekStart.getDate() + 7);
            const nextWeekEnd = new Date(today);
            nextWeekEnd.setDate(nextWeekEnd.getDate() + 14);
            return eventDate >= nextWeekStart && eventDate <= nextWeekEnd;
          case 'this_month':
            return eventDate.getMonth() === now.getMonth() && 
                   eventDate.getFullYear() === now.getFullYear();
          case 'next_month':
            const nextMonth = new Date(now);
            nextMonth.setMonth(nextMonth.getMonth() + 1);
            return eventDate.getMonth() === nextMonth.getMonth() && 
                   eventDate.getFullYear() === nextMonth.getFullYear();
          default:
            return true;
        }
      });
    }

    if (filters.status) {
      const now = new Date();
      filtered = filtered.filter(event => {
        const eventDate = new Date(event.date);
        if (filters.status === 'upcoming') {
          return eventDate >= now;
        } else if (filters.status === 'past') {
          return eventDate < now;
        }
        return true;
      });
    }

    setFilteredEvents(filtered);
  };

  const handleSearch = (searchData: { keyword: string; location: string; date: string }) => {
    setSearchFilters(searchData);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleClearFilters = () => {
    setFilters({
      category: '',
      location: '',
      dateRange: '',
      status: '',
    });
    setSearchFilters({
      keyword: '',
      location: '',
      date: '',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <HeroSection onSearch={handleSearch} />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - Filters & Ads */}
          <div className="lg:w-80 space-y-8">
            {/* Filter Panel */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Filter Events</h2>
              <FilterPanel
                isOpen={isFilterOpen}
                onToggle={() => setIsFilterOpen(!isFilterOpen)}
                filters={filters}
                onFilterChange={handleFilterChange}
                onClearFilters={handleClearFilters}
              />
            </div>

            {/* Advertisement Panel */}
            <div className="hidden lg:block">
              <AdPanel position="sidebar" />
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            {/* Results Header */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {filteredEvents.length === events.length 
                  ? 'All Events' 
                  : `Filtered Events (${filteredEvents.length})`
                }
              </h2>
              <p className="text-gray-600">
                {filteredEvents.length === 0 
                  ? 'No events match your search criteria'
                  : `Showing ${filteredEvents.length} event${filteredEvents.length !== 1 ? 's' : ''}`
                }
              </p>
            </div>

            {/* Event Grid */}
            <EventGrid events={filteredEvents} loading={loading} />

            {/* Inline Ads */}
            <AdPanel position="inline" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;