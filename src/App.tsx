import React, { useEffect, useState, useRef } from 'react';
import { BrowserRouter, Routes, Route, useParams, Link, useLocation, Navigate } from 'react-router-dom';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import * as LucideIcons from 'lucide-react';
import { 
  Globe, Mail, Phone, User, Link as LinkIcon, Send, ExternalLink, 
  Menu, X, ChevronLeft, ChevronRight, CheckCircle, Camera, 
  LayoutGrid, Home, Info, HelpCircle, Image, Building2, MapPin, 
  Plus, Minus,
  Bed, Bath, Square, Calendar, Heart, Share2, ArrowRight,
  PhoneCall, MessageCircle, ChevronUp, Facebook, Instagram, Linkedin, Twitter, Youtube,
  Search, Settings, Crown, Shield, Star, Award, ShieldCheck, Gem, UserCheck, 
  Map, Smartphone, MessageSquare, Clock, ShieldAlert, Sparkles, Building, Landmark,
  Trees, Wind, Droplets, Sun, Moon, Waves, Wifi, Truck, ShoppingBag, CreditCard, Wallet,
  Zap, Headphones, LifeBuoy, Target, Rocket, GraduationCap, Briefcase,
  Activity, Airplay, Archive, AtSign, Bell, Bluetooth, Box, Clipboard, Cloud, Code, Coffee,
  Compass, Cpu, Database, Disc, Download, Droplet, Eye, File, Filter, Flag, Folder,
  Grid, Hash, Inbox, Key, Layers, Link2, List, Lock, Maximize, Minimize, Monitor,
  Music, Paperclip, PieChart, Play, Power, Printer, Radio, RefreshCw, Repeat, Save,
  Scissors, Server, Share, Sliders, Speaker, Tablet, Tag, Terminal, Thermometer,
  ThumbsDown, ThumbsUp, ToggleLeft, ToggleRight, Trash, Tv, Umbrella, Unlock, Upload,
  UserPlus, Video, Volume2, Watch, ZapOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import { cn } from './lib/utils';

// Helper to render any Lucide icon by name
const LucideIcon = ({ name, className }: { name: string, className?: string }) => {
  if (!name) return <LucideIcons.HelpCircle className={className} />;

  // 1. Try exactly as provided (e.g. "ShieldAlert" or "Activity")
  let IconComponent = (LucideIcons as any)[name];

  // 2. Try kebab-to-Pascal conversion (e.g. "external-link" -> "ExternalLink")
  if (!IconComponent && name.includes('-')) {
    const formattedName = name
      .split('-')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join('');
    IconComponent = (LucideIcons as any)[formattedName];
  }

  // 3. Try simple capitalization (e.g. "shield" -> "Shield")
  if (!IconComponent) {
    const capitalized = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    IconComponent = (LucideIcons as any)[capitalized];
  }

  const FinalIcon = IconComponent || LucideIcons.HelpCircle;
  return <FinalIcon className={className} />;
};

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

const getEmbedUrl = (url?: string) => {
  if (!url) return '';
  if (url.includes('youtu.be/')) return url.replace('youtu.be/', 'www.youtube.com/embed/').split('?')[0];
  if (url.includes('watch?v=')) return url.replace('watch?v=', 'embed/').split('&')[0];
  return url;
};

const isYoutubeVideo = (url?: string) => {
  if (!url) return false;
  return url.includes('youtube.com') || url.includes('youtu.be');
};

const getYoutubeBackgroundUrl = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|t\/\d+m\d+s\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  const videoId = (match && match[2].length === 11) ? match[2] : null;
  if (!videoId) return url;
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&playsinline=1&loop=1&playlist=${videoId}&disablekb=1&fs=0&modestbranding=1`;
};

const getYoutubeEmbedUrl = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|t\/\d+m\d+s\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  const videoId = (match && match[2].length === 11) ? match[2] : null;
  if (!videoId) return url;
  return `https://www.youtube.com/embed/${videoId}?rel=0`;
};

function FormattedText({ text, className }: { text: string, className?: string }) {
  if (!text) return null;

  const lines = text.split('\n');
  
  return (
    <div className={className}>
      {lines.map((line, i) => {
        const trimmed = line.trim();

        const h6Match = trimmed.match(/^\/{6}(.+)\/{6}$/);
        if (h6Match) return <h6 key={i} className="text-sm font-bold my-1 text-gray-900">{h6Match[1]}</h6>;
        
        const h5Match = trimmed.match(/^\/{5}(.+)\/{5}$/);
        if (h5Match) return <h5 key={i} className="text-base font-bold my-1 text-gray-900">{h5Match[1]}</h5>;

        const h4Match = trimmed.match(/^\/{4}(.+)\/{4}$/);
        if (h4Match) return <h4 key={i} className="text-lg font-bold my-2 text-gray-900">{h4Match[1]}</h4>;

        const h3Match = trimmed.match(/^\/{3}(.+)\/{3}$/);
        if (h3Match) return <h3 key={i} className="text-xl font-bold my-3 text-gray-900">{h3Match[1]}</h3>;

        const h2Match = trimmed.match(/^\/{2}(.+)\/{2}$/);
        if (h2Match) return <h2 key={i} className="text-2xl md:text-3xl font-serif text-gray-900 leading-tight mt-6 mb-4">{h2Match[1]}</h2>;

        const h1Match = trimmed.match(/^\/(.+)\/$/);
        if (h1Match) return <h1 key={i} className="text-3xl md:text-5xl font-serif text-gray-900 leading-tight mt-8 mb-6">{h1Match[1]}</h1>;

        const parts = line.split(/(\*[^*]+\*[^*]+\*)/g);
        
        if (trimmed === '' && i < lines.length - 1) {
          return <div key={i} className="h-4" />;
        }

        return (
          <p key={i} className="min-h-[1.5em] whitespace-pre-wrap">
            {parts.map((part, pi) => {
              const linkMatch = part.match(/^\*([^*]+)\*([^*]+)\*$/);
              if (linkMatch) {
                return (
                  <a 
                    key={pi} 
                    href={linkMatch[2]} 
                    className="text-blue-600 hover:underline font-bold decoration-blue-600/30 underline-offset-4" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    {linkMatch[1]}
                  </a>
                );
              }
              return part;
            })}
          </p>
        );
      })}
    </div>
  );
}

// --- MAIN SITE COMPONENTS ---
function CreateSubsiteForm() {
  const [formData, setFormData] = useState({
    subsite: '', tab_id: '', name_en: '', name_ar: '', description_en: '', description_ar: '', keywords_en: '', keywords_ar: '', image_url: ''
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('/api/subsite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Failed to submit');
      setStatus('success');
      setFormData({ subsite: '', tab_id: '', name_en: '', name_ar: '', description_en: '', description_ar: '', keywords_en: '', keywords_ar: '', image_url: '' });
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Subsite (e.g. shrka)</label><input required type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.subsite} onChange={e => setFormData({...formData, subsite: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Tab ID (e.g. Pages_shrka)</label><input required type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.tab_id} onChange={e => setFormData({...formData, tab_id: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Name (EN)</label><input required type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.name_en} onChange={e => setFormData({...formData, name_en: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Name (AR)</label><input required type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.name_ar} onChange={e => setFormData({...formData, name_ar: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Description (EN)</label><textarea required className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.description_en} onChange={e => setFormData({...formData, description_en: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Description (AR)</label><textarea required className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.description_ar} onChange={e => setFormData({...formData, description_ar: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Keywords (EN)</label><input required type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.keywords_en} onChange={e => setFormData({...formData, keywords_en: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Keywords (AR)</label><input required type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.keywords_ar} onChange={e => setFormData({...formData, keywords_ar: e.target.value})} /></div>
        <div className="space-y-2 sm:col-span-2"><label className="text-sm font-medium text-gray-700">Image URL</label><input required type="url" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} /></div>
      </div>
      <button disabled={status === 'loading'} type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70">
        {status === 'loading' ? 'Creating...' : 'Create Subsite'}
      </button>
      {status === 'success' && <p className="text-green-600 text-center font-medium">Subsite created successfully!</p>}
      {status === 'error' && <p className="text-red-600 text-center font-medium">Failed to create subsite.</p>}
    </form>
  );
}

function CreatePageForm() {
  const [formData, setFormData] = useState({
    subsite: '', tab_id: '', slug: '', name_en: '', name_ar: '', description_en: '', description_ar: '', buttonlink_en: '', buttonlink_ar: '', keywords_en: '', keywords_ar: '', htmlcode: '', image_url: ''
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [subsites, setSubsites] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/subsites').then(res => res.json()).then(data => setSubsites(data)).catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('/api/subsite-page', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Failed to submit');
      setStatus('success');
      setFormData({ subsite: '', tab_id: '', slug: '', name_en: '', name_ar: '', description_en: '', description_ar: '', buttonlink_en: '', buttonlink_ar: '', keywords_en: '', keywords_ar: '', htmlcode: '', image_url: '' });
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Subsite</label>
          <select required className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.subsite} onChange={e => {
            const selected = subsites.find(s => s.subsite === e.target.value);
            setFormData({...formData, subsite: e.target.value, tab_id: selected?.tab_id || ''});
          }}>
            <option value="">Select a subsite</option>
            {subsites.map(s => <option key={s.subsite} value={s.subsite}>{s.subsite} ({s.tab_id})</option>)}
          </select>
        </div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Slug</label><input required type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Name (EN)</label><input required type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.name_en} onChange={e => setFormData({...formData, name_en: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Name (AR)</label><input required type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.name_ar} onChange={e => setFormData({...formData, name_ar: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Description (EN)</label><textarea required className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.description_en} onChange={e => setFormData({...formData, description_en: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Description (AR)</label><textarea required className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.description_ar} onChange={e => setFormData({...formData, description_ar: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Button Link (EN)</label><input type="url" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.buttonlink_en} onChange={e => setFormData({...formData, buttonlink_en: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Button Link (AR)</label><input type="url" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.buttonlink_ar} onChange={e => setFormData({...formData, buttonlink_ar: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Keywords (EN)</label><input required type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.keywords_en} onChange={e => setFormData({...formData, keywords_en: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Keywords (AR)</label><input required type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.keywords_ar} onChange={e => setFormData({...formData, keywords_ar: e.target.value})} /></div>
        <div className="space-y-2"><label className="text-sm font-medium text-gray-700">Image URL</label><input type="url" className="w-full px-4 py-2 border border-gray-300 rounded-lg" value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} /></div>
        <div className="space-y-2 sm:col-span-2"><label className="text-sm font-medium text-gray-700">HTML Code</label><textarea rows={6} className="w-full px-4 py-2 border border-gray-300 rounded-lg font-mono text-sm" value={formData.htmlcode} onChange={e => setFormData({...formData, htmlcode: e.target.value})} placeholder="<div>Custom HTML here</div>" /></div>
      </div>
      <button disabled={status === 'loading'} type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70">
        {status === 'loading' ? 'Creating...' : 'Create Page'}
      </button>
      {status === 'success' && <p className="text-green-600 text-center font-medium">Page created successfully!</p>}
      {status === 'error' && <p className="text-red-600 text-center font-medium">Failed to create page.</p>}
    </form>
  );
}

// --- MOCK DATA FOR MAIN SITE ---
const SLIDE_IMAGES: string[] = [];
const GALLERY_IMAGES: any[] = [];
const EGYMAIL_UNITS: any[] = [];

function BookingModal({ isOpen, onClose, itemName, lang, settings }: { isOpen: boolean, onClose: () => void, itemName: string, lang: 'en' | 'ar', settings?: any }) {
  const isAr = lang === 'ar';
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    
    try {
      const resp = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          itemName
        })
      });
      
      if (resp.ok) {
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
          <h3 className="text-2xl font-bold font-serif">
            {isAr 
              ? `${settings?.meet_an_expert_button_text_ar || 'تواصل معنا'} - ${itemName}` 
              : `${settings?.meet_an_expert_button_text_en || 'Meet an Expert'} - ${itemName}`}
          </h3>
          <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full transition-colors"><X className="w-6 h-6" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {status === 'success' ? (
            <div className="text-center py-8 space-y-4">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <p className="text-xl font-bold text-gray-800">{isAr ? 'تم استلام طلبك بنجاح!' : 'Booking request received!'}</p>
              <button onClick={onClose} className="text-blue-600 hover:underline">{isAr ? 'إغلاق' : 'Close'}</button>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">{isAr ? 'الاسم' : 'Name'}</label>
                <input required className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">{isAr ? 'رقم الهاتف' : 'Phone'}</label>
                <div dir="ltr" className="phone-input-container">
                  <PhoneInput
                    defaultCountry="eg"
                    value={formData.phone}
                    onChange={(phone) => setFormData({...formData, phone})}
                    inputClassName="!w-full !px-4 !py-3 !border !border-gray-200 !rounded-xl !outline-none focus:!ring-2 focus:!ring-blue-600/20 focus:!border-blue-600 !h-[50px] !text-base"
                    countrySelectorStyleProps={{
                      buttonClassName: "!border !border-gray-200 !rounded-xl !h-[50px] !px-3 !bg-white hover:!bg-gray-50 mr-2",
                    }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">{isAr ? 'البريد الإلكتروني' : 'Email'}</label>
                <input required type="email" className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <button disabled={status === 'loading'} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg hover:shadow-blue-600/30">
                {status === 'loading' 
                  ? (isAr ? 'جاري الإرسال...' : 'Sending...') 
                  : (isAr ? (settings?.meet_an_expert_button_text_ar || 'تواصل معنا') : (settings?.meet_an_expert_button_text_en || 'Meet an Expert'))}
              </button>
            </>
          )}
        </form>
      </motion.div>
    </div>
  );
}

const ICON_MAP: Record<string, any> = {
  LayoutGrid, CheckCircle, Home, MapPin, ExternalLink, Building2,
  Crown, Shield, Star, Award, ShieldCheck, Gem, UserCheck,
  Map, Smartphone, MessageSquare, Clock, ShieldAlert, Sparkles, Building, Landmark,
  Trees, Wind, Droplets, Sun, Moon, Waves, Wifi, Truck, ShoppingBag, CreditCard, Wallet,
  Zap, Headphones, LifeBuoy, Target, Rocket, GraduationCap, Briefcase,
  Activity, Airplay, Archive, AtSign, Bell, Bluetooth, Box, Clipboard, Cloud, Code, Coffee,
  Compass, Cpu, Database, Disc, Download, Droplet, Eye, File, Filter, Flag, Folder,
  Grid, Hash, Inbox, Key, Layers, Link2, List, Lock, Maximize, Minimize, Monitor,
  Music, Paperclip, PieChart, Play, Power, Printer, Radio, RefreshCw, Repeat, Save,
  Scissors, Server, Share, Sliders, Speaker, Tablet, Tag, Terminal, Thermometer,
  ThumbsDown, ThumbsUp, ToggleLeft, ToggleRight, Trash, Tv, Umbrella, Unlock, Upload,
  UserPlus, Video, Volume2, Watch, ZapOff,
  Bed, Bath, Square, Calendar, Heart, Search, Settings, Globe, Mail, Phone, Camera
};

// GLOBAL HELPERS
const getRelativePath = (settings: any, isAr: boolean, key: string, defaultPath: string) => {
  const settingKey = isAr ? `url_${key}_ar` : `url_${key}_en`;
  return settings?.[settingKey] || defaultPath;
};

const getFullPath = (settings: any, isAr: boolean, key: string, defaultPath: string) => {
  const rel = getRelativePath(settings, isAr, key, defaultPath);
  return isAr ? `/ar/${rel}` : `/${rel}`;
};

function MobileNavbar({ lang, settings }: { lang: 'en' | 'ar', settings: any }) {
  const isAr = lang === 'ar';
  const location = useLocation();
  const isHome = location.pathname === '/' || location.pathname === '/ar' || location.pathname === '';

  const navItems = [
    { labelEn: settings?.nav_home_en || 'Home', labelAr: settings?.nav_home_ar || 'الرئيسية', icon: Home, href: getFullPath(settings, isAr, 'home', '') },
    { labelEn: settings?.nav_about_en || 'About', labelAr: settings?.nav_about_ar || 'عن بارك سايت', icon: Info, href: getFullPath(settings, isAr, 'about', 'about') },
    { labelEn: settings?.nav_facilities_en || 'Facilities', labelAr: settings?.nav_facilities_ar || 'المرافق', icon: HelpCircle, href: getFullPath(settings, isAr, 'facilities', 'facilities') },
    { labelEn: settings?.nav_units_en || 'Packages', labelAr: settings?.nav_units_ar || 'الباقات', icon: LayoutGrid, href: getFullPath(settings, isAr, 'units', 'packages') },
    { labelEn: settings?.nav_gallery_en || 'Gallery', labelAr: settings?.nav_gallery_ar || 'المعرض', icon: Image, href: getFullPath(settings, isAr, 'gallery', 'gallery') },
    { labelEn: settings?.nav_contact_en || 'Contact', labelAr: settings?.nav_contact_ar || 'اتصل بنا', icon: MapPin, href: getFullPath(settings, isAr, 'contact', 'contact') },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-[60] lg:hidden bg-white/90 backdrop-blur-xl border-t border-gray-100 pb-2 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item, idx) => {
          const Icon = item.icon;
          const label = isAr ? item.labelAr : item.labelEn;
          const content = (
            <div className="flex flex-col items-center justify-center gap-1 w-full text-gray-500 hover:text-blue-600 transition-colors" key={idx}>
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
            </div>
          );
          
          if (item.href.startsWith('#')) {
             return <a key={idx} href={item.href} className="w-full">{content}</a>;
          }

          if (item.href.includes('#') && !isHome) {
            return <a key={idx} href={item.href} className="w-full">{content}</a>;
          }

          return (
            <Link key={idx} to={item.href} className="w-full">
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function FloatingActions({ settings }: { settings: any }) {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed left-6 bottom-24 lg:bottom-10 z-[70] flex flex-col gap-4 items-center">
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            onClick={scrollToTop}
            className="w-14 h-14 bg-white text-gray-900 rounded-full shadow-2xl flex items-center justify-center border border-gray-100 hover:bg-gray-50 transition-colors"
          >
            <ChevronUp className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            className="flex flex-col gap-4"
          >
            <a 
              href={`tel:${settings?.contact_phone || '+20100000000'}`}
              className="w-14 h-14 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform"
            >
              <Phone className="w-6 h-6" />
            </a>

            <a 
              href={settings?.whatsapp_link || "https://wa.me/20100000000"} 
              target="_blank"
              rel="noopener noreferrer"
              className="w-14 h-14 bg-[#25D366] text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform"
            >
              <MessageCircle className="w-7 h-7" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsVisible(!isVisible)}
        className={cn(
          "w-12 h-12 rounded-full shadow-xl flex items-center justify-center transition-all duration-300",
          isVisible 
            ? "bg-gray-800 text-white rotate-0" 
            : "bg-blue-600 text-white rotate-0 shadow-blue-500/20"
        )}
        title={isVisible ? "Hide Contacts" : "Show Contacts"}
      >
        {isVisible ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
      </button>
    </div>
  );
}

function AboutPage({ settings, lang }: { settings: any, lang: 'en' | 'ar' }) {
  const isAr = lang === 'ar';
  const siteName = isAr ? (settings?.site_name_ar || 'ميج بومب') : (settings?.site_name_en || 'megpump.com');
  
  const pageTitle = isAr ? (settings?.seo_title_about_ar || settings?.seo_about_title_ar || `${siteName} - ${settings?.nav_about_ar || 'عن المشروع'}`) : (settings?.seo_title_about_en || settings?.seo_about_title_en || `${siteName} - ${settings?.nav_about_en || 'About Us'}`);
  
  const pageDesc = isAr 
    ? (settings?.seo_desc_about_ar || settings?.about_description_ar || settings?.about_p1_ar) 
    : (settings?.seo_desc_about_en || settings?.about_description_en || settings?.about_p1_en);

  const pageKeywords = isAr ? settings?.seo_keywords_about_ar : settings?.seo_keywords_about_en;

  return (
    <div className="py-32 min-h-screen">
      <Helmet>
        <title>{pageTitle}</title>
        {pageDesc && <meta name="description" content={pageDesc} />}
        {pageKeywords && <meta name="keywords" content={pageKeywords} />}
        <meta property="og:title" content={pageTitle} />
        {pageDesc && <meta property="og:description" content={pageDesc} />}
        <meta property="og:image" content={settings?.about_og || settings?.about_image_url} />
      </Helmet>
      <section className="max-w-[1600px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-10 order-2 lg:order-1">
            <div className="space-y-4">
              <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-sm flex items-center gap-3">
                <div className="h-px w-8 bg-blue-600"></div> 
                {isAr ? (settings?.about_tag_ar || 'عن ميج بومب') : (settings?.about_tag_en || 'About megpump.com')}
              </span>
            </div>
            
            <div className="space-y-12">
              {/* Block 1 */}
              <div className="space-y-4">
                <h2 className="text-3xl md:text-4xl font-serif text-gray-900 leading-tight">
                  {isAr ? (settings?.about_title_ar || 'بيت صُمم لراحتك') : (settings?.about_title_en || 'A Home Designed for Comfort')}
                </h2>
                <FormattedText 
                  className="text-lg text-gray-600 leading-relaxed max-w-2xl" 
                  text={isAr ? settings?.about_p1_ar : settings?.about_p1_en} 
                />
              </div>

              {/* Block 2 */}
              {(settings?.about_p2_en || settings?.about_p2_ar) && (
                <div className="space-y-4">
                  <h2 className="text-3xl md:text-4xl font-serif text-gray-900 leading-tight">
                    {isAr ? (settings?.about_p2_title_ar || 'جودة لا تضاهى') : (settings?.about_p2_title_en || 'Unmatched Quality')}
                  </h2>
                  <FormattedText 
                    className="text-lg text-gray-600 leading-relaxed max-w-2xl" 
                    text={isAr ? settings?.about_p2_ar : settings?.about_p2_en} 
                  />
                </div>
              )}

              {/* Block 3 */}
              {(settings?.about_p3_en || settings?.about_p3_ar) && (
                <div className="space-y-4">
                  <h2 className="text-3xl md:text-4xl font-serif text-gray-900 leading-tight">
                    {isAr ? (settings?.about_p3_title_ar || 'موقع استراتيجي') : (settings?.about_p3_title_en || 'Strategic Location')}
                  </h2>
                  <FormattedText 
                    className="text-lg text-gray-600 leading-relaxed max-w-2xl" 
                    text={isAr ? settings?.about_p3_ar : settings?.about_p3_en} 
                  />
                </div>
              )}

              <div className="pt-6 flex flex-wrap gap-4">
                <Link to={getFullPath(settings, isAr, 'facilities', 'facilities')} className="inline-flex items-center gap-3 bg-blue-600 text-white px-10 py-5 rounded-full font-bold uppercase tracking-widest text-sm hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20">
                  {isAr ? (settings?.about_explore_facilities_button_text_ar || 'استكشف المرافق') : (settings?.about_explore_facilities_button_text_en || 'Explore Facilities')}
                  <ArrowRight className={cn("w-5 h-5", isAr && "rotate-180")} />
                </Link>
                <Link to={getFullPath(settings, isAr, 'partners', 'partners')} className="inline-flex flex-1 md:flex-none items-center justify-center gap-3 bg-white text-gray-900 border-2 border-gray-200 px-8 py-5 rounded-full font-bold uppercase tracking-widest text-sm hover:border-gray-900 transition-all">
                  {isAr ? (settings?.nav_partners_ar || 'الشركاء') : (settings?.nav_partners_en || 'Partners')}
                </Link>
                <Link to={getFullPath(settings, isAr, 'clients', 'clients')} className="inline-flex flex-1 md:flex-none items-center justify-center gap-3 bg-white text-gray-900 border-2 border-gray-200 px-8 py-5 rounded-full font-bold uppercase tracking-widest text-sm hover:border-gray-900 transition-all">
                  {isAr ? (settings?.nav_clients_ar || 'العملاء') : (settings?.nav_clients_en || 'Clients')}
                </Link>
              </div>
            </div>
          </div>
          <div className="relative group order-1 lg:order-2">
            <div className="absolute -inset-4 bg-blue-600/5 rounded-[40px] transform rotate-3 group-hover:rotate-1 transition-transform"></div>
            <img 
              src={settings?.about_image_url || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=1000&auto=format&fit=crop"} 
              alt="megpump.com View" 
              className="relative w-full aspect-[4/5] object-cover rounded-[40px]"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FacilitiesPage({ features, settings, lang }: { features: any[], settings: any, lang: 'en' | 'ar' }) {
  const isAr = lang === 'ar';
  const siteName = isAr ? (settings?.site_name_ar || 'ميج بومب') : (settings?.site_name_en || 'megpump.com');
  
  const pageTitle = isAr ? (settings?.seo_title_facilities_ar || settings?.seo_facilities_title_ar || `${siteName} - ${settings?.nav_facilities_ar || 'المرافق والخدمات'}`) : (settings?.seo_title_facilities_en || settings?.seo_facilities_title_en || `${siteName} - ${settings?.nav_facilities_en || 'Facilities & Amenities'}`);
  
  const pageDesc = isAr 
    ? (settings?.seo_desc_facilities_ar || settings?.facilities_description_ar || settings?.footer_desc_ar) 
    : (settings?.seo_desc_facilities_en || settings?.facilities_description_en || settings?.footer_desc_en);

  const pageKeywords = isAr ? settings?.seo_keywords_facilities_ar : settings?.seo_keywords_facilities_en;

  return (
    <div className="py-32 min-h-screen">
      <Helmet>
        <title>{pageTitle}</title>
        {pageDesc && <meta name="description" content={pageDesc} />}
        {pageKeywords && <meta name="keywords" content={pageKeywords} />}
        <meta property="og:title" content={pageTitle} />
        {pageDesc && <meta property="og:description" content={pageDesc} />}
        {settings?.facilities_og && <meta property="og:image" content={settings.facilities_og} />}
      </Helmet>
      <section className="max-w-[1600px] mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto space-y-6 mb-24">
          <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-sm flex items-center justify-center gap-3">
            <div className="h-px w-8 bg-blue-600"></div> 
            {isAr ? (settings?.why_tag_ar || 'لماذا تختارنا؟') : (settings?.why_tag_en || 'Why Choose Us')}
          </span>
          <h1 className="text-4xl md:text-5xl font-serif title-fs">
            {isAr ? (settings?.facilities_title_ar || settings?.why_title_ar || 'خدمات ومرافق استثنائية') : (settings?.facilities_title_en || settings?.why_title_en || 'Facilities & Amenities')}
          </h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-12 gap-x-12">
            {features.map((f: any, i: number) => {
              return (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  className="space-y-4 group"
                >
                  <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 transform group-hover:scale-110 shadow-lg shadow-blue-600/10">
                    <LucideIcon name={f.icon || f.iconName} className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold">{isAr ? (f.titleAr || f.title_ar) : (f.titleEn || f.title_en)}</h3>
                  <p className="text-lg text-gray-500 leading-relaxed whitespace-pre-wrap">
                    {isAr ? (f.descAr || f.desc_ar) : (f.descEn || f.desc_en)}
                  </p>
                </motion.div>
              );
            })}
        </div>
      </section>
    </div>
  );
}

function UnitsPage({ units, settings, lang, onBook }: { units: any[], settings: any, lang: 'en' | 'ar', onBook: (name: string) => void }) {
  const isAr = lang === 'ar';
  const siteName = isAr ? (settings?.site_name_ar || 'ميج بومب') : (settings?.site_name_en || 'megpump.com');
  
  const pageTitle = isAr ? (settings?.seo_title_units_ar || settings?.seo_units_title_ar || `${siteName} - ${settings?.nav_units_ar || 'الوحدات السكنية المتاحة'}`) : (settings?.seo_title_units_en || settings?.seo_units_title_en || `${siteName} - ${settings?.nav_units_en || 'Available Units'}`);

  const pageDesc = isAr 
    ? (settings?.seo_desc_units_ar || settings?.units_description_ar) 
    : (settings?.seo_desc_units_en || settings?.units_description_en);
  const pageKeywords = isAr ? settings?.seo_keywords_units_ar : settings?.seo_keywords_units_en;
  
  return (
    <div className="py-32 min-h-screen bg-gray-50/50">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc || (isAr ? 'تصفح أفضل الخدمات في ميج بومب' : 'Browse the best services in megpump.com')} />
        {pageKeywords && <meta name="keywords" content={pageKeywords} />}
        <meta property="og:title" content={pageTitle} />
        {settings?.units_og && <meta property="og:image" content={settings.units_og} />}
      </Helmet>
      <section className="max-w-[1600px] mx-auto px-6">
        <div className="text-center space-y-4 mb-20">
          <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-sm flex items-center justify-center gap-3">
            <div className="h-px w-8 bg-blue-600"></div> 
            {isAr ? (settings?.nav_units_ar || 'الوحدات المتاحة') : (settings?.nav_units_en || 'Units')}
          </span>
          <h1 className="text-5xl md:text-7xl font-serif title-fs">
            {isAr ? (settings?.units_title_ar || 'اختر وحدتك المثالية') : (settings?.units_title_en || 'Our Unit Portfolio')}
          </h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {units.map((unit: any) => {
            const showStats = settings?.package_stat?.toString().toLowerCase() !== 'no';
            return (
              <div key={unit.id} className="bg-white rounded-[40px] overflow-hidden shadow-xl border border-gray-100 group hover:shadow-2xl transition-all" dir={isAr ? "rtl" : "ltr"}>
                <Link to={getFullPath(settings, isAr, 'units', 'packages') + `/${unit.id}`} className="relative block aspect-[4/3] overflow-hidden">
                  <img src={unit.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" referrerPolicy="no-referrer" />
                  <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full font-bold text-blue-900 text-sm z-10">
                    {isAr 
                      ? (unit.units_tag_ar || settings?.units_tag_ar || 'تحت الإنشاء') 
                      : (unit.units_tag_en || settings?.units_tag_en || 'Off-Plan')}
                  </div>
                </Link>
                <div className="p-10 space-y-8">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm font-bold text-gray-500 uppercase tracking-widest">
                      <span>{isAr ? (settings?.site_name_ar || 'ميج بومب') : (settings?.site_name_en || 'megpump.com')}</span>
                      <span className="text-blue-600 font-bold">{isAr ? (unit.price_ar || unit.price_en) : unit.price_en}</span>
                    </div>
                    <Link to={getFullPath(settings, isAr, 'units', 'packages') + `/${unit.id}`} className="block">
                      <h3 className="text-3xl font-serif font-bold group-hover:text-blue-600 transition-colors">
                        {isAr ? unit.name_ar : unit.name_en}
                      </h3>
                    </Link>
                  </div>
                  
                  {showStats && (
                    <div className="grid grid-cols-3 gap-4 py-6 border-y border-gray-100 text-gray-500">
                      <div className="flex flex-col items-center gap-1">
                        <LucideIcon name={settings?.package_stat1_icon || 'Bed'} className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          {isAr 
                            ? `${settings?.package_stat1_title_ar || 'غرف'} ${unit.package_stat1_ar}` 
                            : `${unit.package_stat1_en} ${settings?.package_stat1_title_en || 'Beds'}`}
                        </span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <LucideIcon name={settings?.package_stat2_icon || 'Bath'} className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          {isAr 
                            ? `${settings?.package_stat2_title_ar || 'حمام'} ${unit.package_stat2_ar}` 
                            : `${unit.package_stat2_en} ${settings?.package_stat2_title_en || 'Baths'}`}
                        </span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <LucideIcon name={settings?.package_stat3_icon || 'Square'} className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          {isAr 
                            ? `${settings?.package_stat3_title_ar || 'متر'} ${unit.package_stat3_ar}` 
                            : `${unit.package_stat3_en} ${settings?.package_stat3_title_en || 'm²'}`}
                        </span>
                      </div>
                    </div>
                  )}

                <div className="flex gap-4">
                  <Link to={getFullPath(settings, isAr, 'units', 'packages') + `/${unit.id}`} className="flex-1 bg-gray-100 hover:text-blue-600 text-gray-800 font-bold py-4 rounded-2xl text-center transition-colors">
                    {isAr ? 'التفاصيل' : 'Details'}
                  </Link>
                  <button onClick={() => onBook(isAr ? unit.name_ar : unit.name_en)} className="flex-1 bg-blue-600 hover:bg-[var(--color-blue-400)] text-white font-bold py-4 rounded-2xl text-center transition-all shadow-lg shadow-blue-600/20">
                    {isAr ? (settings?.meet_an_expert_button_text_ar || 'تواصل معنا') : (settings?.meet_an_expert_button_text_en || 'Meet an Expert')}
                  </button>
                </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CALL TO ACTION BANNER */}
      {(settings?.units_call_to_action_button_en || settings?.units_call_to_action_button_ar) && (
        <section className="mt-24 bg-blue-600 py-20 text-white w-full">
          <div className="max-w-[1600px] mx-auto px-6 text-center space-y-8">
            <div className="max-w-3xl mx-auto space-y-4">
              <h2 className="text-4xl md:text-5xl font-serif leading-tight text-white">
                {isAr ? settings.units_call_to_action_header_ar : settings.units_call_to_action_header_en}
              </h2>
              <p className="text-white text-xl font-bold drop-shadow-lg opacity-100">
                {isAr ? settings.units_call_to_action_text_ar : settings.units_call_to_action_text_en}
              </p>
            </div>
            <div>
              <a 
                href={isAr ? (settings.units_call_to_action_url_ar || settings.units_call_to_action_url_en) : settings.units_call_to_action_url_en} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 bg-white text-blue-900 px-12 py-5 rounded-full font-bold uppercase tracking-widest hover:bg-[var(--color-blue-400)] hover:text-white transition-all shadow-2xl shadow-black/20"
              >
                <MessageCircle className="w-6 h-6 text-green-500 fill-green-500/10 shrink-0" />
                <span>{isAr ? settings.units_call_to_action_button_ar : settings.units_call_to_action_button_en}</span>
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function HeroSection({ isAr, mainData, onBook }: { isAr: boolean, mainData: any, onBook: (name: string) => void }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = mainData?.slideshow || SLIDE_IMAGES;
  const stats = mainData?.stats || [
    { val: '17', labelAr: 'عمارة سكنية', labelEn: 'Residential Buildings' },
    { val: '10000', labelAr: 'متر مساحات خضراء', labelEn: 'Green Spaces' },
    { val: '10', labelAr: 'أفدنة', labelEn: 'Acres' }
  ];

  useEffect(() => {
    if (slides.length <= 1) return;
    
    const currentSlideIsVideo = isYoutubeVideo(slides[activeSlide]);
    const duration = currentSlideIsVideo ? 15000 : 6000;
    
    const timer = setTimeout(() => {
      setActiveSlide(prev => (prev + 1) % slides.length);
    }, duration);

    return () => clearTimeout(timer);
  }, [slides.length, activeSlide, slides]);

  const button1Text = isAr 
    ? (mainData?.settings?.hero_button_ar_text || 'عن المنصة') 
    : (mainData?.settings?.hero_button_en_text || 'Explore Platform');
  
  const button1Url = isAr 
    ? (mainData?.settings?.hero_button_ar_url || getFullPath(mainData?.settings, isAr, 'about', 'about')) 
    : (mainData?.settings?.hero_button_en_url || getFullPath(mainData?.settings, isAr, 'about', 'about'));

  const button2Text = isAr 
    ? (mainData?.settings?.hero_button_2_ar_text || mainData?.settings?.meet_an_expert_button_text_ar || 'تواصل معنا') 
    : (mainData?.settings?.hero_button_2_en_text || mainData?.settings?.meet_an_expert_button_text_en || 'Meet an Expert');

  const button2Url = isAr 
    ? (mainData?.settings?.hero_button_2_ar_url || '') 
    : (mainData?.settings?.hero_button_2_en_url || '');

  return (
    <section className="relative min-h-[94vh] lg:min-h-[101vh] w-full overflow-hidden pt-0 flex flex-col bg-white">
      {/* Background Slideshow with Ken Burns Effect */}
      <div className="absolute inset-0 z-0 bg-white">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2, ease: "easeInOut" }}
            className="absolute inset-0 h-full w-full"
          >
            {isYoutubeVideo(slides[activeSlide]) ? (
              <div className="absolute inset-0 overflow-hidden bg-white">
                <iframe
                  src={getYoutubeBackgroundUrl(slides[activeSlide])}
                  className="absolute top-1/2 left-1/2 w-[150vw] h-[84.375vw] min-h-[150vh] min-w-[266.66vh] -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-80"
                  allow="autoplay; encrypted-media"
                  style={{ border: 'none' }}
                />
              </div>
            ) : (
              <motion.img
                src={slides[activeSlide]}
                initial={{ scale: 1.2, x: isAr ? 20 : -20 }}
                animate={{ scale: 1, x: 0 }}
                transition={{ duration: 6, ease: "linear" }}
                className="absolute inset-0 h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            )}
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
      </div>

      <div className="relative z-10 flex-grow flex items-center pt-36 lg:pt-44 pb-12">
        <div className="max-w-[1600px] mx-auto px-6 w-full">
          <div className="max-w-4xl space-y-12">
            <div className="space-y-6">
              <motion.div
                key={`tag-${activeSlide}`}
                initial={{ opacity: 0, x: isAr ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-4"
              >
                <div className="h-0.5 w-12 bg-blue-500"></div>
                <span className="text-white font-bold uppercase tracking-[0.4em] text-xs">
                  {isAr 
                    ? (mainData?.settings?.hero_start_text_ar || mainData?.settings?.hero_tag_ar || 'مستقبل التواصل') 
                    : (mainData?.settings?.hero_start_text_en || mainData?.settings?.hero_tag_en || 'The Future of Content')}
                </span>
              </motion.div>

              <motion.h1 
                key={`title-${activeSlide}`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-serif text-white leading-[1.1] tracking-tight hero-fs"
              >
                {isAr 
                  ? (mainData?.settings?.hero_title_ar || 'اكتشف رقي المعيشة') 
                  : (mainData?.settings?.hero_title_en || 'Discover the Future of Living')}
              </motion.h1>
            </div>
            
            <motion.p 
              key={`desc-${activeSlide}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-white text-lg md:text-xl lg:text-2xl max-w-2xl leading-relaxed font-bold drop-shadow-lg opacity-100"
            >
              {isAr 
                ? (mainData?.settings?.hero_desc_ar || 'كمبوند ميج بومب هو عنوانك للسكن الفاخر والراحة المطلقة في قلب حدائق أكتوبر.') 
                : (mainData?.settings?.hero_desc_en || 'megpump.com is a professional multisite platform manager that scales your business globally.')}
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-6 pt-6"
            >
              {button1Url.startsWith('http') ? (
                <a 
                  href={button1Url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="bg-white text-blue-900 px-12 py-5 rounded-full font-bold uppercase tracking-widest text-sm hover:bg-[var(--color-blue-400)] hover:text-white transition-all shadow-2xl group border-2 border-white"
                >
                  <span className="flex items-center gap-3">
                    {button1Text}
                    <ArrowRight className={cn("w-5 h-5 transition-transform group-hover:translate-x-1", isAr && "rotate-180 group-hover:-translate-x-1")} />
                  </span>
                </a>
              ) : (
                <Link to={button1Url} className="bg-white text-blue-900 px-12 py-5 rounded-full font-bold uppercase tracking-widest text-sm hover:bg-[var(--color-blue-400)] hover:text-white transition-all shadow-2xl group border-2 border-white">
                  <span className="flex items-center gap-3">
                    {button1Text}
                    <ArrowRight className={cn("w-5 h-5 transition-transform group-hover:translate-x-1", isAr && "rotate-180 group-hover:-translate-x-1")} />
                  </span>
                </Link>
              )}
              
              {button2Url ? (
                <a 
                  href={button2Url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="bg-blue-600 text-white px-12 py-5 rounded-full font-bold uppercase tracking-widest text-sm hover:bg-[var(--color-blue-400)] transition-all shadow-2xl border-2 border-transparent"
                >
                  {button2Text}
                </a>
              ) : (
                <button 
                  onClick={() => onBook('General Inquiry')} 
                  className="bg-blue-600 text-white px-12 py-5 rounded-full font-bold uppercase tracking-widest text-sm hover:bg-[var(--color-blue-400)] transition-all shadow-2xl border-2 border-transparent"
                >
                  {button2Text}
                </button>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Slide Indicators */}
      {slides.length > 1 && (
        <div className="relative z-20 max-w-[1600px] mx-auto px-6 w-full flex gap-4 pb-12">
          {slides.map((_: any, idx: number) => (
            <button
              key={idx}
              onClick={() => setActiveSlide(idx)}
              className="flex-grow h-1 bg-white/20 relative overflow-hidden group"
            >
              {activeSlide === idx && (
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 6, ease: "linear" }}
                  className="absolute inset-0 bg-blue-500"
                />
              )}
              <div className="absolute inset-0 bg-white/40 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>
      )}

      {/* Stats Section */}
      <div className="relative z-20 bg-black/40 backdrop-blur-xl border-t border-white/10">
        <div className="max-w-[1600px] mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 divide-white/10 lg:divide-x rtl:divide-x-reverse">
          {stats.slice(0, 4).map((stat: any, i: number) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + (i * 0.1) }}
              className={cn(
                "py-8 flex flex-col gap-1 items-center lg:items-start px-4 border-white/10",
                i % 2 === 0 && "border-r rtl:border-l rtl:border-r-0 lg:border-0",
                i < 2 && "border-b lg:border-0",
                isAr ? "lg:text-right" : "lg:text-left text-center lg:text-left"
              )}
            >
              <span className="text-4xl lg:text-5xl font-mono font-light text-blue-400 tracking-tighter">
                {stat.val}
              </span>
              <span className="uppercase tracking-[0.2em] text-[10px] font-bold text-white/60">
                {isAr ? (stat.labelAr || stat.label_ar) : (stat.labelEn || stat.label_en)}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function GalleryPage({ gallery, settings, lang }: { gallery: any[], settings: any, lang: 'en' | 'ar' }) {
  const isAr = lang === 'ar';
  const [activeTab, setActiveTab] = useState('all');

  const siteName = isAr ? (settings?.site_name_ar || 'ميج بومب') : (settings?.site_name_en || 'megpump.com');
  const pageTitle = isAr ? (settings?.seo_title_gallery_ar || settings?.seo_gallery_title_ar || `${siteName} - ${settings?.nav_gallery_ar || 'معرض الصور'}`) : (settings?.seo_title_gallery_en || settings?.seo_gallery_title_en || `${siteName} - ${settings?.nav_gallery_en || 'Gallery'}`);
  
  const pageDesc = isAr 
    ? (settings?.seo_desc_gallery_ar || settings?.gallery_description_ar || 'استكشف روعة التصميم في ميج بومب من خلال معرض الصور') 
    : (settings?.seo_desc_gallery_en || settings?.gallery_description_en || 'Explore the megpump.com network through our gallery');

  const pageKeywords = isAr ? settings?.seo_keywords_gallery_ar : settings?.seo_keywords_gallery_en;

  const tabs = [
    { id: 'all', en: 'All', ar: 'الكل' },
    ...Array.from(new Set(gallery.map(img => img.category))).map(cat => {
      const match = gallery.find(img => img.category === cat);
      return {
        id: cat,
        en: match?.en || cat,
        ar: match?.ar || cat
      };
    })
  ].filter(t => t.id);

  const filteredGallery = activeTab === 'all' 
    ? gallery 
    : gallery.filter(img => img.category === activeTab);

  return (
    <div className="py-32 min-h-screen">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        {pageKeywords && <meta name="keywords" content={pageKeywords} />}
        <meta property="og:title" content={pageTitle} />
        {settings?.gallery_og && <meta property="og:image" content={settings.gallery_og} />}
      </Helmet>
      <section className="max-w-[1600px] mx-auto px-6 space-y-20">
        <div className="text-center space-y-6">
          <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-sm flex items-center justify-center gap-3">
            <div className="h-px w-8 bg-blue-600"></div> 
            {isAr ? (settings?.gallery_tag_ar || settings?.nav_gallery_ar || 'معرض الصور') : (settings?.gallery_tag_en || settings?.nav_gallery_en || 'Visual Gallery')}
          </span>
          <h1 className="text-5xl md:text-7xl font-serif title-fs">
            {isAr ? (settings?.gallery_title_ar || 'استكشف روعة المكان') : (settings?.gallery_title_en || 'Experience the Distinction')}
          </h1>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-8 py-3 rounded-full font-bold uppercase tracking-widest text-sm transition-all border-2",
                activeTab === tab.id 
                  ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/30" 
                  : "bg-white border-gray-100 text-gray-500 hover:border-blue-600 hover:text-blue-600"
              )}
            >
              {isAr ? tab.ar : tab.en}
            </button>
          ))}
        </div>

        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredGallery.map((img: any, i: number) => (
               <motion.div 
                 layout
                 key={img.id || i}
                 initial={{ opacity: 0, scale: 0.9 }}
                 animate={{ opacity: 1, scale: 1 }}
                 exit={{ opacity: 0, scale: 0.9 }}
                 transition={{ duration: 0.3 }}
                 className="relative aspect-[4/3] overflow-hidden rounded-[40px] shadow-xl group cursor-pointer"
               >
                 <img 
                   src={img.url} 
                   className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" 
                   referrerPolicy="no-referrer"
                   alt="Gallery"
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-10">
                   <span className="text-blue-400 font-bold uppercase tracking-widest text-xs mb-2">
                     {isAr ? (img.ar || img.categoryAr || img.category) : (img.en || img.categoryEn || img.category)}
                   </span>
                   <p className="text-white font-serif text-xl font-bold">
                     {isAr ? (img.labelAr || img.ar) : (img.labelEn || img.en)}
                   </p>
                 </div>
               </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>
    </div>
  );
}

function ContactPage({ settings, lang }: { settings: any, lang: 'en' | 'ar' }) {
  const isAr = lang === 'ar';
  const siteName = isAr ? (settings?.site_name_ar || 'ميج بومب') : (settings?.site_name_en || 'megpump.com');
  
  const pageTitle = isAr ? (settings?.seo_title_contact_ar || settings?.seo_contact_title_ar || `${siteName} - ${settings?.nav_contact_ar || 'اتصل بنا'}`) : (settings?.seo_title_contact_en || settings?.seo_contact_title_en || `${siteName} - ${settings?.nav_contact_en || 'Contact Us'}`);

  const pageDesc = isAr 
    ? (settings?.seo_desc_contact_ar || settings?.contact_description_ar || 'تواصل معنا لمعرفة العروض المتاحة وخطط السداد') 
    : (settings?.seo_desc_contact_en || settings?.contact_description_en || 'Contact us to learn about available offers and payment plans');

  const pageKeywords = isAr ? settings?.seo_keywords_contact_ar : settings?.seo_keywords_contact_en;

  const cleanPhone = (settings?.contact_phone || '+20 100 000 000').replace(/^'/, '');
  const cleanEmail = (settings?.contact_email || 'info@megpump.com');

  return (
    <div className="py-32 min-h-screen">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        {pageKeywords && <meta name="keywords" content={pageKeywords} />}
        <meta property="og:title" content={pageTitle} />
        {settings?.contact_og && <meta property="og:image" content={settings.contact_og} />}
      </Helmet>
      <section className="max-w-[1600px] mx-auto px-6 space-y-20">
        <div className="text-center space-y-6">
          <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-sm flex items-center justify-center gap-3">
            <div className="h-px w-8 bg-blue-600"></div> 
            {isAr ? (settings?.nav_contact_ar || 'تواصل معنا') : (settings?.nav_contact_en || 'Get in Touch')}
          </span>
          <h1 className="text-5xl md:text-7xl font-serif title-fs">
            {isAr ? 'نحن هنا لمساعدتكم' : 'How can we help you?'}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          <div className="space-y-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
              <a href={`tel:${cleanPhone}`} className="bg-gray-50 p-10 rounded-[40px] space-y-4 hover:bg-gray-100 transition-colors block group">
                <div className="bg-white w-12 h-12 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all"><Phone className="w-6 h-6" /></div>
                <h3 className="text-xl font-bold">{isAr ? (settings?.contact_call_us_ar || 'اتصل بنا') : (settings?.contact_call_us_en || 'Call Us')}</h3>
                <p className="text-gray-500 font-bold text-lg" dir="ltr">{cleanPhone}</p>
              </a>
              <a href={`mailto:${cleanEmail}`} className="hidden md:block bg-gray-50 p-10 rounded-[40px] space-y-4 hover:bg-gray-100 transition-colors group">
                <div className="bg-white w-12 h-12 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all"><Mail className="w-6 h-6" /></div>
                <h3 className="text-xl font-bold">{isAr ? (settings?.contact_email_us_ar || 'راسلنا') : (settings?.contact_email_us_en || 'Email Us')}</h3>
                <p className="text-gray-500 font-bold text-lg">{cleanEmail}</p>
              </a>
            </div>
            
            <div className="bg-blue-600 p-12 rounded-[40px] text-white space-y-8 shadow-2xl shadow-blue-600/20">
               <h3 className="text-3xl font-serif text-white">{isAr ? (settings?.contact_hq_title_ar || 'المقر الرئيسي') : (settings?.contact_hq_title_en || 'Main Headquarters')}</h3>
               <p className="text-xl text-white font-bold leading-relaxed drop-shadow-lg opacity-100">
                 {isAr ? (settings?.contact_hq_desc_ar || 'حدائق أكتوبر، الجيزة، مصر. استمتع بالوصول السهل لكل الخدمات المحيطة.') : (settings?.contact_hq_desc_en || 'October Gardens, Giza, Egypt. Enjoy easy access to all surrounding services and facilities.')}
               </p>
               <div className="flex flex-wrap gap-4 md:gap-6">
                  {(settings?.social_facebook || settings?.social_fb) && (
                    <a href={settings.social_facebook || settings.social_fb} target="_blank" rel="noopener noreferrer" className="bg-white/10 hover:bg-white/20 p-4 rounded-full transition-all flex items-center justify-center">
                      <Facebook className="w-6 h-6" />
                    </a>
                  )}
                  {(settings?.social_instagram || settings?.social_ig) && (
                    <a href={settings.social_instagram || settings.social_ig} target="_blank" rel="noopener noreferrer" className="bg-white/10 hover:bg-white/20 p-4 rounded-full transition-all flex items-center justify-center">
                      <Instagram className="w-6 h-6" />
                    </a>
                  )}
                  {(settings?.social_linkedin || settings?.social_li) && (
                    <a href={settings.social_linkedin || settings.social_li} target="_blank" rel="noopener noreferrer" className="bg-white/10 hover:bg-white/20 p-4 rounded-full transition-all flex items-center justify-center">
                      <Linkedin className="w-6 h-6" />
                    </a>
                  )}
                  {settings?.social_x && (
                    <a href={settings.social_x} target="_blank" rel="noopener noreferrer" className="bg-white/10 hover:bg-white/20 p-4 rounded-full transition-all flex items-center justify-center">
                      <Twitter className="w-6 h-6" />
                    </a>
                  )}
                  {(settings?.social_youtube || settings?.social_yt) && (
                    <a href={settings.social_youtube || settings.social_yt} target="_blank" rel="noopener noreferrer" className="bg-white/10 hover:bg-white/20 p-4 rounded-full transition-all flex items-center justify-center">
                      <Youtube className="w-6 h-6" />
                    </a>
                  )}
                  {settings?.social_tiktok && (
                    <a href={settings.social_tiktok} target="_blank" rel="noopener noreferrer" className="bg-white/10 hover:bg-white/20 p-4 rounded-full transition-all flex items-center justify-center">
                       <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.9-.32-1.98-.23-2.81.31-.75.42-1.24 1.25-1.33 2.1-.1.7.1 1.41.53 1.98.5.73 1.45 1.13 2.34 1.01.81-.07 1.55-.54 1.9-1.27.33-.62.4-1.34.39-2.04-.01-3.35-.01-6.7 0-10.05v-.01z"/></svg>
                    </a>
                  )}
               </div>
            </div>
          </div>

          <div 
            className="h-[600px] rounded-[40px] overflow-hidden shadow-2xl border-8 border-gray-100 relative iframe-container"
            dangerouslySetInnerHTML={{ 
              __html: settings?.map_html || '' 
            }}
          />
        </div>
      </section>
    </div>
  );
}

function NewsList({ news, settings, lang }: { news: any[], settings: any, lang: 'en' | 'ar' }) {
  const isAr = lang === 'ar';
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const filteredNews = news.filter(item => {
    if (!item.language) return true; // Fallback for old data
    const langLower = item.language.toLowerCase();
    return isAr ? langLower === 'arabic' : langLower === 'english';
  });
  
  const totalPages = Math.ceil(filteredNews.length / itemsPerPage);
  const currentNews = filteredNews.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const siteName = isAr ? (settings?.site_name_ar || 'ميج بومب') : (settings?.site_name_en || 'megpump.com');
  
  const pageTitle = isAr ? (settings?.seo_title_news_ar || settings?.seo_news_title_ar || `${siteName} - ${settings?.nav_news_ar || 'آخر الأخبار'}`) : (settings?.seo_title_news_en || settings?.seo_news_title_en || `${siteName} - ${settings?.nav_news_en || 'Latest News'}`);

  const pageDesc = isAr 
    ? (settings?.seo_desc_news_ar || settings?.news_description_ar || 'تابع أحدث أخبار وتطورات المنصة') 
    : (settings?.seo_desc_news_en || settings?.news_description_en || 'Stay updated with the latest news and developments of the platform');

  const pageKeywords = isAr ? settings?.seo_keywords_news_ar : settings?.seo_keywords_news_en;

  return (
    <div className="py-32 max-w-[1600px] mx-auto px-6 min-h-screen">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        {pageKeywords && <meta name="keywords" content={pageKeywords} />}
        <meta property="og:title" content={pageTitle} />
        {settings?.news_og && <meta property="og:image" content={settings.news_og} />}
      </Helmet>
      <div className="space-y-4 mb-16 text-center">
        <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-sm flex items-center justify-center gap-3">
          <div className="h-px w-8 bg-blue-600"></div> 
          {isAr ? (settings?.nav_news_ar || 'الأخبار') : (settings?.nav_news_en || 'News')}
        </span>
        <h1 className="text-5xl md:text-6xl font-serif title-fs">
          {isAr ? 'آخر الأخبار والفعاليات' : 'Latest News & Events'}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {currentNews.map((item, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="group block bg-white rounded-[32px] overflow-hidden shadow-xl hover:shadow-2xl transition-all border border-gray-100"
          >
            <div className="aspect-[16/9] overflow-hidden relative">
              {item.youtube_url ? (
                <iframe 
                  src={getEmbedUrl(item.youtube_url)} 
                  className="w-full h-full"
                  allowFullScreen
                />
              ) : (
                <img 
                  src={item.image_url} 
                  alt={item.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
              )}
            </div>
            <div className="p-8 space-y-4">
              <h2 className="text-2xl font-bold group-hover:text-blue-600 transition-colors line-clamp-2">
                {item.title}
              </h2>
              <p className="text-gray-600 line-clamp-3 leading-relaxed">
                {item.description}
              </p>
              <Link 
                to={getFullPath(settings, isAr, 'news', 'news') + `/${item.permalink || item.id}`}
                className="inline-flex items-center gap-2 text-blue-600 font-bold uppercase tracking-widest text-xs pt-2"
              >
                {isAr ? 'اقرأ المزيد' : 'Read More'}
                <ArrowRight className={cn("w-4 h-4", isAr && "rotate-180")} />
              </Link>
            </div>
          </motion.div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-20">
          <button 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(p => p - 1)}
            className="p-4 rounded-full border border-gray-200 disabled:opacity-30 hover:bg-gray-50 bg-white shadow-sm"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <span className="font-bold text-gray-400">
            {currentPage} / {totalPages}
          </span>
          <button 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(p => p + 1)}
            className="p-4 rounded-full border border-gray-200 disabled:opacity-30 hover:bg-gray-50 bg-white shadow-sm"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
}

function NewsDetail({ news, lang, settings }: { news: any[], lang: 'en' | 'ar', settings: any }) {
  const { slug } = useParams();
  const isAr = lang === 'ar';
  const siteName = isAr ? (settings?.site_name_ar || 'ميج بومب') : (settings?.site_name_en || 'megpump.com');
  const item = news.find(n => {
    const slugMatch = n.permalink === slug || n.id === slug;
    if (!slugMatch) return false;
    if (!n.language) return true;
    const langLower = n.language.toLowerCase();
    return isAr ? langLower === 'arabic' : langLower === 'english';
  });

  if (!item) return <div className="py-40 text-center text-2xl">News not found</div>;

  return (
    <div className="py-32 max-w-[1000px] mx-auto px-6">
      <Helmet>
        <title>{siteName} - {item.title}</title>
        {item.keywords && <meta name="keywords" content={item.keywords} />}
        {item.description && <meta name="description" content={item.description} />}
        <meta property="og:type" content="article" />
        <meta property="og:title" content={item.title} />
        {item.description && <meta property="og:description" content={item.description} />}
        {item.image_url && <meta property="og:image" content={item.image_url} />}
      </Helmet>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-12">
        <Link to={getFullPath(settings, isAr, 'news', 'news')} className="inline-flex items-center gap-2 text-blue-600 font-bold uppercase tracking-widest text-xs">
          <ChevronLeft className={cn("w-4 h-4", isAr && "rotate-180")} />
          {isAr ? 'العودة للأخبار' : 'Back to News'}
        </Link>

        <div className="space-y-6 text-center">
          <h1 className="text-4xl md:text-6xl font-serif leading-tight title-fs">{item.title}</h1>
          <FormattedText 
            className="text-xl text-gray-500 max-w-2xl mx-auto" 
            text={item.description} 
          />
        </div>

        {!item.youtube_url ? (
          <div className="rounded-[40px] overflow-hidden shadow-2xl">
            <img 
              src={item.image_url} 
              alt={item.title} 
              className="w-full h-auto"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : (
          <div className="aspect-video rounded-[40px] overflow-hidden shadow-2xl">
            <iframe 
              src={getEmbedUrl(item.youtube_url)}
              className="w-full h-full"
              allowFullScreen
            />
          </div>
        )}

        {item.slideshow_urls && item.slideshow_urls.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
             {item.slideshow_urls.map((url: string, i: number) => (
               <img key={i} src={url} className="rounded-2xl h-48 w-full object-cover shadow-lg" referrerPolicy="no-referrer" />
             ))}
          </div>
        )}

        <div className="prose prose-lg max-w-none prose-blue">
          <div className="whitespace-pre-wrap text-gray-700 leading-loose text-lg">
            {item.long_description}
          </div>
        </div>

        {item.button_url && (
          <div className="text-center pt-10">
            <a 
              href={item.button_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-blue-600 text-white px-12 py-6 rounded-full font-bold uppercase tracking-[0.2em] shadow-xl shadow-blue-600/30 hover:bg-blue-700 transition-all inline-block"
            >
              {isAr ? 'عرض التفاصيل' : 'View Details'}
            </a>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function TopBar({ settings, isAr, setBookingItem }: { settings: any, isAr: boolean, setBookingItem: (val: string) => void }) {
  return (
    <div className="bg-gray-900 py-3 border-b border-white/5 text-white">
      <div className="max-w-[1600px] mx-auto px-6 flex justify-between items-center text-[10px] sm:text-xs font-bold uppercase tracking-widest">
        <div className={cn("flex items-center gap-4 sm:gap-8", isAr ? "flex-row-reverse" : "flex-row")}>
          {settings?.contact_phone && (
            <a href={`tel:${settings.contact_phone}`} className="flex items-center gap-2 hover:text-blue-400 transition-colors">
              <Phone className="w-3 h-3 sm:w-4 sm:h-4" />
              <span dir="ltr">{settings.contact_phone}</span>
            </a>
          )}
        </div>
        <div className={cn("flex items-center gap-4 sm:gap-8", isAr ? "flex-row-reverse" : "flex-row")}>
          <Link to={getFullPath(settings, isAr, 'partners', 'partners')} className="hidden md:inline hover:text-blue-400 transition-colors">
            {isAr ? (settings?.nav_partners_ar || 'الشركاء') : (settings?.nav_partners_en || 'Partners')}
          </Link>
          <Link to={getFullPath(settings, isAr, 'clients', 'clients')} className="hidden md:inline hover:text-blue-400 transition-colors">
            {isAr ? (settings?.nav_clients_ar || 'العملاء') : (settings?.nav_clients_en || 'Clients')}
          </Link>
          <button 
            onClick={() => setBookingItem('Request from Top Bar')}
            className="bg-blue-600 text-white px-4 py-1.5 rounded-full hover:bg-blue-700 transition-all text-[9px] sm:text-[11px] no-custom-fs"
          >
            {isAr ? 'إرسال طلب' : 'Send Request'}
          </button>
        </div>
      </div>
    </div>
  );
}

function LogoImage({ settings, isAr }: { settings: any, isAr: boolean }) {
  const [error, setError] = useState(false);
  const logoUrl = settings?.logo_url || settings?.logo || settings?.logo_image;
  
  if (!logoUrl || error) {
    return (
      <div className="flex items-center gap-2">
        <Building2 className="w-8 h-8 text-blue-600" />
        <span className="font-bold text-xl text-blue-900 hidden sm:inline">
          {isAr ? (settings?.site_name_ar || 'ميج بومب') : (settings?.site_name_en || 'megpump.com')}
        </span>
      </div>
    );
  }
  
  return (
    <img 
      src={logoUrl} 
      alt={(isAr ? settings?.site_name_ar : settings?.site_name_en) || "Logo"} 
      className="h-10 w-auto object-contain max-w-[200px]" 
      referrerPolicy="no-referrer"
      onError={() => {
        console.warn('Logo failed to load:', logoUrl);
        setError(true);
      }}
    />
  );
}

function PageLoader() {
  const cachedData = (() => {
    try {
      const cached = localStorage.getItem('megpump_main_data_v1');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return null;
  })();

  // Use the provided Google Drive image as the primary loader
  const favicon = "https://lh3.googleusercontent.com/u/0/d/1yU99eJ4qKMCKHLJjYGTU_d3gPoy9tnfk";

  return (
    <div className="min-h-screen bg-white flex items-center justify-center text-center">
      <div className="flex flex-col items-center gap-6">
        <div className="relative group">
          <motion.div 
            className="absolute -inset-4 rounded-full border border-blue-100"
            animate={{ scale: [0.95, 1.1, 0.95], opacity: [0.3, 0.6, 0.3] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          />
          {favicon ? (
            <motion.div animate={{ opacity: 1, scale: 1 }} className="relative z-10">
              <motion.img 
                src={favicon} 
                className="w-24 h-24 object-contain drop-shadow-2xl"
                animate={{ 
                  scale: [1, 1.05, 1],
                  filter: ["brightness(1)", "brightness(1.1)", "brightness(1)"]
                }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                referrerPolicy="no-referrer"
              />
            </motion.div>
          ) : (
            <div className="relative z-10 w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center">
              <Building2 className="w-8 h-8 text-blue-600 animate-pulse" />
            </div>
          )}
        </div>

        <div className="flex justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-blue-200 rounded-full"
              animate={{ scale: [1, 1.5, 1], backgroundColor: ["#E0F2FE", "#3B82F6", "#E0F2FE"] }}
              transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function MainSite({ lang }: { lang: 'en' | 'ar' }) {
  const isAr = lang === 'ar';
  const location = useLocation();
  const [galleryTab, setGalleryTab] = useState('all');
  const [bookingItem, setBookingItem] = useState<string | null>(null);
  const [showAllLive, setShowAllLive] = useState(false);
  const [mainData, setMainData] = useState<{
    units: any[], slideshow: string[], why: any[], gallery: any[], settings: any, stats: any[], news: any[], logos: any[], locations?: any[], live?: any[]
  } | null>(() => {
    try {
      const cached = localStorage.getItem('megpump_main_data_v1');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return null;
  });

  useEffect(() => {
    fetch(`/api/main-data?t=${Date.now()}`)
      .then(res => {
        if (!res.ok) throw new Error('No data');
        return res.json();
      })
      .then(data => {
        setMainData(data);
        localStorage.setItem('megpump_main_data_v1', JSON.stringify(data));
      })
      .catch((err) => {
        console.error('Fetch error:', err);
        if (!mainData) {
          setMainData({ units: [], slideshow: [], why: [], gallery: [], settings: {}, stats: [], news: [], logos: [], locations: [], live: [] });
        }
      });
  }, []);

  useEffect(() => {
    const brandColor = mainData?.settings?.brand_color || '#204191';
    const accentColor = mainData?.settings?.brand_accent || mainData?.settings?.brand_color_secondary || '#3058b5';
    
    if (brandColor) {
      document.documentElement.style.setProperty('--color-blue-500', brandColor);
      document.documentElement.style.setProperty('--color-blue-600', brandColor);
      document.documentElement.style.setProperty('--color-blue-700', brandColor);
      document.documentElement.style.setProperty('--color-blue-800', brandColor);
      document.documentElement.style.setProperty('--color-blue-900', brandColor);
    }
    
    if (accentColor) {
      document.documentElement.style.setProperty('--color-blue-400', accentColor);
      document.documentElement.style.setProperty('--color-blue-300', accentColor);
    }
    
    // Derived light colors if strictly needed, otherwise keep defaults
    if (brandColor) {
      // Very crude light version by adding opacity if color is hex
      if (brandColor.startsWith('#')) {
        document.documentElement.style.setProperty('--color-blue-50', brandColor + '10');
        document.documentElement.style.setProperty('--color-blue-100', brandColor + '20');
      }
    }
    
    // Global Font Size Support
    const fontSize = mainData?.settings?.a_font_size || mainData?.settings?.font_size;
    if (fontSize) {
      const cleanSize = fontSize.match(/^\d+$/) ? `${fontSize}px` : fontSize;
      document.documentElement.style.fontSize = cleanSize;
    } else {
      document.documentElement.style.fontSize = ''; // Reset to default
    }
  }, [mainData]);

  const units = mainData?.units || EGYMAIL_UNITS;
  const gallery = mainData?.gallery || GALLERY_IMAGES;
  const locations = mainData?.locations || [];
  const live = mainData?.live || [];
  const whyFeatures = mainData?.why || [
    { iconName: 'LayoutGrid', titleAr: 'تصميم فريد', titleEn: 'Unique Design', descAr: '١٧ مبنى سكني مصمم بعناية فائقة من قبل صبور للاستشارات الهندسية.', descEn: '17 modern residential buildings designed by Sabbour Engineering Consultants.' },
    { iconName: 'CheckCircle', titleAr: 'جودة فائقة', titleEn: 'Superior Quality', descAr: 'استخدام أفضل الخامات الخرسانية والأنظمة الذكية المتطورة.', descEn: 'Utilizing the finest concrete and latest smart systems.' },
    { iconName: 'Home', titleAr: 'مساحات واسعة', titleEn: 'Spacious Living', descAr: 'اختر من بين مجموعة من الشقق المصممة لراحتك تبدأ من ١١٥ متر.', descEn: 'Choose from designed apartments starting at 115 square meters.' },
    { iconName: 'MapPin', titleAr: 'موقع مثالي', titleEn: 'Ideal Location', descAr: 'استمتع بالراحة في حدائق أكتوبر مع وصول سهل لكل الخدمات.', descEn: 'Enjoy the convenience in October Gardens with easy access to all services.' },
    { iconName: 'ExternalLink', titleAr: 'تملك مرن', titleEn: 'Flexible Ownership', descAr: 'خطط دفع ميسرة تبدأ من ١٠٪ مقدم وتقسيط يصل لعشر سنوات.', descEn: 'Flexible payment plans starting at 10% down payment and up to 10 years.' },
    { iconName: 'Building2', titleAr: 'أمن ٢٤/٧', titleEn: '24/7 Security', descAr: 'أنظمة مراقبة متطورة وفريق أمني على مدار الساعة.', descEn: 'Providing an unparalleled level of safety with 24/7 surveillance.' }
  ];

  const galleryTabs = [
    { id: 'all', ar: 'الكل', en: 'All Features' },
    { id: 'amenities', ar: 'خدمات', en: 'Amenities' },
    { id: 'entertainment', ar: 'ترفيه', en: 'Entertainment' },
    { id: 'facilities', ar: 'مرافق', en: 'Facilities' },
    { id: 'residential', ar: 'سكني', en: 'Residential' },
  ];

  const filteredGallery = galleryTab === 'all' 
    ? gallery 
    : gallery.filter((img: any) => img.category === galleryTab);

  if (!mainData) {
    return <PageLoader />;
  }

  const mm = mainData?.settings?.maintenance_mode?.toString().toLowerCase();
  if (mm === 'yes' || mm === 'true' || mm === '1' || mm === 'on') {
    return (
      <div className={cn("min-h-screen bg-gray-50 flex items-center justify-center p-4 text-center", isAr ? "font-arabic" : "font-sans")} dir={isAr ? "rtl" : "ltr"}>
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 space-y-6 border border-gray-100">
          <div className="w-24 h-24 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Settings className="w-12 h-12" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 title-fs">
            {isAr ? 'الموقع تحت الصيانة' : 'Under Maintenance'}
          </h1>
          <p className="text-lg text-gray-600">
            {isAr 
              ? 'نحن نقوم ببعض التحديثات وسنعود قريباً. شكراً لتفهمكم.' 
              : 'We are performing some updates and will be back soon. Thank you for your patience.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("min-h-screen bg-white text-gray-900", isAr ? "font-arabic" : "font-sans")} dir={isAr ? "rtl" : "ltr"}>
      <Helmet>
        <title>{isAr 
          ? (mainData?.settings?.seo_title_home_ar || mainData?.settings?.seo_home_title_ar || `${mainData?.settings?.site_name_ar || 'ميج بومب'} - ${mainData?.settings?.home_title_ar || 'الرئيسية'}`) 
          : (mainData?.settings?.seo_title_home_en || mainData?.settings?.seo_home_title_en || `${mainData?.settings?.site_name_en || 'megpump.com'} - ${mainData?.settings?.home_title_en || 'Home'}`)}
        </title>
        <meta name="description" content={isAr 
          ? (mainData?.settings?.seo_desc_home_ar || mainData?.settings?.footer_desc_ar || 'منصة مواقع متعددة احترافية') 
          : (mainData?.settings?.seo_desc_home_en || mainData?.settings?.footer_desc_en || 'Professional multisite platform manager')} 
        />
        {isAr 
          ? mainData?.settings?.seo_keywords_home_ar && <meta name="keywords" content={mainData.settings.seo_keywords_home_ar} />
          : mainData?.settings?.seo_keywords_home_en && <meta name="keywords" content={mainData.settings.seo_keywords_home_en} />
        }
        {mainData?.settings?.favicon_url && <link rel="icon" href={mainData.settings.favicon_url} media="(prefers-color-scheme: light)" />}
        {mainData?.settings?.favicon_dark_url && <link rel="icon" href={mainData.settings.favicon_dark_url} media="(prefers-color-scheme: dark)" />}
        {mainData?.settings?.favicon_url && !mainData?.settings?.favicon_dark_url && <link rel="icon" href={mainData.settings.favicon_url} />}
        {!mainData?.settings?.favicon_url && mainData?.settings?.favicon_dark_url && <link rel="icon" href={mainData.settings.favicon_dark_url} />}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={isAr 
          ? (mainData?.settings?.seo_title_home_ar || mainData?.settings?.site_name_ar) 
          : (mainData?.settings?.seo_title_home_en || mainData?.settings?.site_name_en)} 
        />
        <meta property="og:image" content={mainData?.settings?.home_og || mainData?.slideshow?.[0] || mainData?.settings?.about_image_url} />
        <style>
          {`
            :root {
              ${mainData?.settings?.h1_font_size ? `--h1-fs: ${mainData.settings.h1_font_size};` : ''}
              ${mainData?.settings?.h2_font_size ? `--h2-fs: ${mainData.settings.h2_font_size};` : ''}
              ${mainData?.settings?.h3_font_size ? `--h3-fs: ${mainData.settings.h3_font_size};` : ''}
              ${mainData?.settings?.h4_font_size ? `--h4-fs: ${mainData.settings.h4_font_size};` : ''}
              ${mainData?.settings?.h5_font_size ? `--h5-fs: ${mainData.settings.h5_font_size};` : ''}
              ${mainData?.settings?.h6_font_size ? `--h6-fs: ${mainData.settings.h6_font_size};` : ''}
              ${mainData?.settings?.p_font_size ? `--p-fs: ${mainData.settings.p_font_size};` : ''}
              ${mainData?.settings?.a_font_size ? `--a-fs: ${mainData.settings.a_font_size};` : ''}
              ${mainData?.settings?.title_font_size ? `--title-fs: ${mainData.settings.title_font_size};` : ''}
              ${mainData?.settings?.hero_font_size ? `--hero-fs: ${mainData.settings.hero_font_size};` : ''}
            }
            ${mainData?.settings?.h1_font_size ? `h1 { font-size: var(--h1-fs) !important; }` : ''}
            ${mainData?.settings?.h2_font_size ? `h2 { font-size: var(--h2-fs) !important; }` : ''}
            ${mainData?.settings?.h3_font_size ? `h3 { font-size: var(--h3-fs) !important; }` : ''}
            ${mainData?.settings?.h4_font_size ? `h4 { font-size: var(--h4-fs) !important; }` : ''}
            ${mainData?.settings?.h5_font_size ? `h5 { font-size: var(--h5-fs) !important; }` : ''}
            ${mainData?.settings?.h6_font_size ? `h6 { font-size: var(--h6-fs) !important; }` : ''}
            ${mainData?.settings?.p_font_size ? `p:not(.no-custom-fs) { font-size: var(--p-fs) !important; }` : ''}
            ${mainData?.settings?.a_font_size ? `a:not(.no-custom-fs) { font-size: var(--a-fs) !important; }` : ''}
            ${mainData?.settings?.title_font_size ? `.title-fs { font-size: var(--title-fs) !important; }` : ''}
            ${mainData?.settings?.hero_font_size ? `.hero-fs { font-size: var(--hero-fs) !important; }` : ''}
          `}
        </style>
      </Helmet>

      {/* HEADER */}
      <div className="fixed top-0 inset-x-0 z-50">
        <TopBar settings={mainData?.settings} isAr={isAr} setBookingItem={(val) => setBookingItem(val)} />
        <header className="bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-md text-gray-900">
          <div className="max-w-[1600px] mx-auto px-6 h-20 flex items-center justify-between">
            <Link to={getFullPath(mainData?.settings, isAr, 'home', '')} className="flex items-center gap-2">
              <LogoImage settings={mainData?.settings} isAr={isAr} />
            </Link>
            
            <div className="flex items-center gap-4 lg:gap-6 xl:gap-10">
              <nav className="hidden lg:flex items-center gap-4 xl:gap-10">
                {[
                  { id: 'home', en: mainData?.settings?.nav_home_en || 'Home', ar: mainData?.settings?.nav_home_ar || 'الرئيسية', href: getFullPath(mainData?.settings, isAr, 'home', '') },
                  { id: 'about', en: mainData?.settings?.nav_about_en || 'About', ar: mainData?.settings?.nav_about_ar || 'عن بارك سايت', href: getFullPath(mainData?.settings, isAr, 'about', 'about') },
                  { id: 'facilities', en: mainData?.settings?.nav_facilities_en || 'Facilities', ar: mainData?.settings?.nav_facilities_ar || 'المرافق', href: getFullPath(mainData?.settings, isAr, 'facilities', 'facilities') },
                  { id: 'gallery', en: mainData?.settings?.nav_gallery_en || 'Gallery', ar: mainData?.settings?.nav_gallery_ar || 'المعرض', href: getFullPath(mainData?.settings, isAr, 'gallery', 'gallery') },
                  { id: 'units', en: mainData?.settings?.nav_units_en || 'Packages', ar: mainData?.settings?.nav_units_ar || 'الباقات', href: getFullPath(mainData?.settings, isAr, 'units', 'packages') },
                  { id: 'news', en: mainData?.settings?.nav_news_en || 'News', ar: mainData?.settings?.nav_news_ar || 'الأخبار', href: getFullPath(mainData?.settings, isAr, 'news', 'news') },
                  { id: 'contact', en: mainData?.settings?.nav_contact_en || 'Contact', ar: mainData?.settings?.nav_contact_ar || 'اتصل بنا', href: getFullPath(mainData?.settings, isAr, 'contact', 'contact') }
                ].map(item => (
                  item.href ? (
                    <Link key={item.id} to={item.href} className="text-sm font-bold uppercase tracking-widest text-gray-600 hover:text-blue-600 transition-colors">
                      {isAr ? item.ar : item.en}
                    </Link>
                  ) : (
                    <a key={item.id} href={`#${item.id}`} className="text-sm font-bold uppercase tracking-widest text-gray-600 hover:text-blue-600 transition-colors">
                      {isAr ? item.ar : item.en}
                    </a>
                  )
                ))}
                <div className="w-px h-6 bg-gray-200"></div>
              </nav>
              <Link 
                to={isAr ? location.pathname.replace(/^\/ar/, '') || '/' : `/ar${location.pathname === '/' ? '' : location.pathname}`} 
                className="text-sm font-bold text-blue-600 flex items-center gap-1 border-2 border-blue-600/10 px-3 py-1.5 lg:px-4 lg:py-2 rounded-full hover:bg-blue-600 hover:text-white transition-all whitespace-nowrap"
              >
                <Globe className="w-4 h-4" />
                <span className="text-[10px] lg:text-sm">{isAr ? 'English' : 'العربية'}</span>
              </Link>
            </div>
          </div>
        </header>
      </div>

      {/* CONTENT ROUTES */}
      <main className={cn("flex-grow", (location.pathname === '/' || location.pathname === '/ar' || location.pathname === '/ar/' || location.pathname === '') ? "pt-0" : "pt-32")}>
        <Routes>
          <Route path="/" element={
            <>
              {/* SLIDESHOW HERO */}
              <HeroSection isAr={isAr} mainData={mainData} onBook={(name) => setBookingItem(name)} />

              {/* ABOUT SECTION TEASER */}
              <section className="py-16 max-w-[1600px] mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                  <div className="space-y-6 order-2 lg:order-1">
                    <div className="space-y-3">
                      <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-xs flex items-center gap-3">
                        <div className="h-px w-6 bg-blue-600"></div> 
                        {isAr ? (mainData?.settings?.about_tag_ar || 'عن ميج بومب') : (mainData?.settings?.about_tag_en || 'About megpump.com')}
                      </span>
                    </div>

                    <div className="space-y-8">
                      {/* Block 1 */}
                      <div className="space-y-2">
                        <h3 className="text-2xl font-serif text-gray-900">
                          {isAr ? (mainData?.settings?.about_title_ar || 'بيت صُمم لراحتك') : (mainData?.settings?.about_title_en || 'A Home Designed for Comfort')}
                        </h3>
                        <FormattedText 
                          className="text-gray-600 leading-relaxed text-sm lg:text-base" 
                          text={isAr ? mainData?.settings?.about_p1_ar : mainData?.settings?.about_p1_en} 
                        />
                      </div>

                      {/* Block 2 */}
                      {(mainData?.settings?.about_p2_en || mainData?.settings?.about_p2_ar) && (
                        <div className="space-y-2">
                          <h3 className="text-2xl font-serif text-gray-900">
                            {isAr ? (mainData?.settings?.about_p2_title_ar || 'جودة لا تضاهى') : (mainData?.settings?.about_p2_title_en || 'Unmatched Quality')}
                          </h3>
                          <FormattedText 
                            className="text-gray-600 leading-relaxed text-sm lg:text-base" 
                            text={isAr ? mainData?.settings?.about_p2_ar : mainData?.settings?.about_p2_en} 
                          />
                        </div>
                      )}

                      {/* Block 3 */}
                      {(mainData?.settings?.about_p3_en || mainData?.settings?.about_p3_ar) && (
                        <div className="space-y-2">
                          <h3 className="text-2xl font-serif text-gray-900">
                            {isAr ? (mainData?.settings?.about_p3_title_ar || 'موقع استراتيجي') : (mainData?.settings?.about_p3_title_en || 'Strategic Location')}
                          </h3>
                          <FormattedText 
                            className="text-gray-600 leading-relaxed text-sm lg:text-base" 
                            text={isAr ? mainData?.settings?.about_p3_ar : mainData?.settings?.about_p3_en} 
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-4 flex flex-wrap gap-4">
                      <Link to={getFullPath(mainData?.settings, isAr, 'about', 'about')} className="inline-flex items-center gap-3 bg-blue-600 text-white px-8 py-4 rounded-full font-bold uppercase tracking-widest text-sm hover:bg-blue-700 transition-all">
                        {isAr ? 'اقرأ المزيد' : 'Read More'}
                        <ArrowRight className={cn("w-4 h-4", isAr && "rotate-180")} />
                      </Link>
                      <Link to={getFullPath(mainData?.settings, isAr, 'partners', 'partners')} className="inline-flex flex-1 md:flex-none items-center justify-center gap-3 bg-white text-gray-900 border-2 border-gray-200 px-8 py-4 rounded-full font-bold uppercase tracking-widest text-sm hover:border-gray-900 transition-all">
                        {isAr ? (mainData?.settings?.nav_partners_ar || 'الشركاء') : (mainData?.settings?.nav_partners_en || 'Partners')}
                      </Link>
                      <Link to={getFullPath(mainData?.settings, isAr, 'clients', 'clients')} className="inline-flex flex-1 md:flex-none items-center justify-center gap-3 bg-white text-gray-900 border-2 border-gray-200 px-8 py-4 rounded-full font-bold uppercase tracking-widest text-sm hover:border-gray-900 transition-all">
                        {isAr ? (mainData?.settings?.nav_clients_ar || 'العملاء') : (mainData?.settings?.nav_clients_en || 'Clients')}
                      </Link>
                    </div>
                  </div>
                  <div className="relative group order-1 lg:order-2">
                    <img 
                      src={mainData?.settings?.about_image_url || "https://picsum.photos/seed/about/800/1000"} 
                      alt="About" 
                      className="w-full aspect-[4/5] object-cover rounded-[40px]"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              </section>

              {/* LIVE FROM VENECIA */}
              {(live && live.length > 0) && (
                <section id="live" className="py-24 bg-black overflow-hidden relative text-white">
                  <div className="absolute inset-0 opacity-20 pointer-events-none">
                     <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black" />
                  </div>
                  <div className="max-w-[1600px] mx-auto px-6 relative z-10 space-y-16">
                     <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="space-y-4 max-w-2xl">
                          <span className="text-blue-500 font-bold uppercase tracking-[0.3em] text-sm flex items-center gap-3">
                             <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                             {isAr ? 'بث مباشر' : 'Live Vlog'}
                          </span>
                          <h2 className="text-4xl md:text-5xl font-serif">
                            {isAr ? (mainData?.settings?.live_ar || 'مباشر من فينيسيا') : (mainData?.settings?.live_en || 'Live From Venecia')}
                          </h2>
                          {(mainData?.settings?.live_ar_description || mainData?.settings?.live_en_description) && (
                            <p className="text-gray-400 text-lg leading-relaxed">
                              {isAr ? mainData?.settings?.live_ar_description : mainData?.settings?.live_en_description}
                            </p>
                          )}
                        </div>
                        
                        {live.length > 4 && (
                          <button 
                            onClick={() => setShowAllLive(!showAllLive)}
                            className="shrink-0 inline-flex items-center gap-3 border border-gray-700 hover:border-white px-8 py-4 rounded-full font-bold uppercase tracking-widest text-sm transition-all text-white"
                          >
                            {showAllLive 
                              ? (isAr ? 'عرض الأقل' : 'Show Less') 
                              : (isAr ? 'عرض الكل' : 'View All')}
                          </button>
                        )}
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {(showAllLive ? live : live.slice(0, 4)).map((video: any, idx: number) => {
                          const isShort = video.live_video_url?.includes('shorts/');
                          return (
                            <div 
                              key={video.live_id || idx} 
                              className={cn(
                                "relative rounded-3xl overflow-hidden bg-gray-900 group shadow-2xl border border-gray-800",
                                isShort ? "aspect-[9/16] md:col-span-1" : "aspect-video md:col-span-2"
                              )}
                            >
                               <iframe 
                                 src={getYoutubeEmbedUrl(video.live_video_url)}
                                 className="absolute inset-0 w-full h-full"
                                 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                 allowFullScreen
                                 title={video.live_id || `Video ${idx}`}
                                 style={{ border: 'none' }}
                               />
                            </div>
                          );
                        })}
                     </div>
                  </div>
                </section>
              )}

              {/* FACILITIES TEASER (6 items) */}
              <section className="py-16 bg-gray-50">
                <div className="max-w-[1600px] mx-auto px-6 space-y-10">
                  <div className="text-center max-w-3xl mx-auto space-y-4">
                    <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-xs">
                      {isAr ? (mainData?.settings?.home_facilities_subtitle_ar || 'مرافقنا') : (mainData?.settings?.home_facilities_subtitle_en || 'Our Facilities')}
                    </span>
                    <h2 className="text-4xl font-serif">
                      {isAr ? (mainData?.settings?.facilities_title_ar || mainData?.settings?.why_title_ar || 'خدمات استثنائية') : (mainData?.settings?.facilities_title_en || mainData?.settings?.why_title_en || 'Exceptional Services')}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {whyFeatures.slice(0, 6).map((f: any, i: number) => {
                       return (
                         <div key={i} className="bg-white p-7 rounded-[32px] shadow-sm border border-gray-100 space-y-4 hover:shadow-xl transition-all group">
                            <div className="bg-blue-50 w-14 h-14 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                               <LucideIcon name={f.icon || f.iconName} className="w-7 h-7" />
                            </div>
                            <h3 className="text-xl font-bold">{isAr ? (f.titleAr || f.title_ar) : (f.titleEn || f.title_en)}</h3>
                            <p className="text-gray-500 text-sm line-clamp-2 whitespace-pre-wrap">{isAr ? (f.descAr || f.desc_ar) : (f.descEn || f.desc_en)}</p>
                         </div>
                       );
                    })}
                  </div>
                  <div className="text-center">
                    <Link to={getFullPath(mainData?.settings, isAr, 'facilities', 'facilities')} className="inline-flex items-center gap-3 border-2 border-blue-600 text-blue-600 px-10 py-5 rounded-full font-bold uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all">
                      {isAr 
                        ? (mainData?.settings?.home_facilities_button_ar || 'كل المرافق') 
                        : (mainData?.settings?.home_facilities_button_en || 'View All Facilities')}
                    </Link>
                  </div>
                </div>
              </section>

              {/* UNITS TEASER */}
              <section className="py-20">
                <div className="max-w-[1600px] mx-auto px-6 space-y-12 text-center">
                  <div className="space-y-3">
                    <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-xs">
                      {isAr ? (mainData?.settings?.home_units_subtitle_ar || 'باقاتنا') : (mainData?.settings?.home_units_subtitle_en || 'Our Packages')}
                    </span>
                    <h2 className="text-4xl font-serif">
                      {isAr ? (mainData?.settings?.units_title_ar || 'اختر باقتك المفضلة') : (mainData?.settings?.units_title_en || 'Choose Your Preferred Package')}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {units.slice(0, 3).map((unit: any) => (
                      <div key={unit.id} className={cn("group bg-white rounded-[32px] overflow-hidden shadow-xl border border-gray-100 h-full flex flex-col", isAr ? "text-right" : "text-left")} dir={isAr ? "rtl" : "ltr"}>
                         <div className="relative aspect-[4/3] overflow-hidden">
                            <img src={unit.image} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500" referrerPolicy="no-referrer" />
                            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full font-bold text-blue-900 text-xs z-10">
                              {isAr 
                                ? (unit.units_tag_ar || mainData?.settings?.units_tag_ar || 'تحت الإنشاء') 
                                : (unit.units_tag_en || mainData?.settings?.units_tag_en || 'Off-Plan')}
                            </div>
                         </div>
                         <div className="p-6 space-y-3 flex-grow flex flex-col justify-between">
                            <h3 className="text-xl font-serif font-bold">{isAr ? unit.name_ar : unit.name_en}</h3>
                            <div className="flex justify-between items-center text-blue-600 font-bold">
                               <span className="text-lg">{isAr ? (unit.price_ar || unit.price_en) : unit.price_en}</span>
                               <Link to={getFullPath(mainData?.settings, isAr, 'units', 'packages') + `/${unit.id}`} className="p-3 bg-blue-50 rounded-xl hover:bg-blue-600 hover:text-white transition-all">
                                  <ArrowRight className={cn("w-5 h-5", isAr && "rotate-180")} />
                               </Link>
                            </div>
                         </div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <Link to={getFullPath(mainData?.settings, isAr, 'units', 'packages')} className="bg-blue-600 text-white px-10 py-5 rounded-full font-bold uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/30 inline-block">
                      {isAr ? (mainData?.settings?.home_units_button_ar || 'عرض كل الباقات') : (mainData?.settings?.home_units_button_en || 'View All Packages')}
                    </Link>
                  </div>
                </div>
              </section>

              {/* UNITS CALL TO ACTION BANNER (HOME) */}
              {(mainData?.settings?.units_call_to_action_button_en || mainData?.settings?.units_call_to_action_button_ar) && (
                <section className="bg-blue-600 py-20 text-white w-full no-custom-fs">
                  <div className="max-w-[1600px] mx-auto px-6 text-center space-y-8">
                    <div className="max-w-3xl mx-auto space-y-4">
                      <h2 className="text-4xl md:text-5xl font-serif leading-tight">
                        {isAr ? mainData.settings.units_call_to_action_header_ar : mainData.settings.units_call_to_action_header_en}
                      </h2>
                      <p className="text-xl text-white font-bold drop-shadow-lg opacity-100">
                        {isAr ? mainData.settings.units_call_to_action_text_ar : mainData.settings.units_call_to_action_text_en}
                      </p>
                    </div>
                    <div>
                      <a 
                        href={isAr ? (mainData.settings.units_call_to_action_url_ar || mainData.settings.units_call_to_action_url_en) : mainData.settings.units_call_to_action_url_en} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-3 bg-white text-blue-900 px-12 py-5 rounded-full font-bold uppercase tracking-widest hover:bg-[var(--color-blue-400)] hover:text-white transition-all shadow-2xl shadow-black/20"
                      >
                        <MessageCircle className="w-6 h-6 text-green-500 fill-green-500/10 shrink-0" />
                        <span>{isAr ? mainData.settings.units_call_to_action_button_ar : mainData.settings.units_call_to_action_button_en}</span>
                      </a>
                    </div>
                  </div>
                </section>
              )}

              {/* GALLERY SECTION (TEASER) */}
              <section id="gallery" className="py-24 bg-gray-50 overflow-hidden text-center">
                 <div className="max-w-[1600px] mx-auto px-6 space-y-16">
                    <div className="space-y-4">
                      <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-sm">
                        {isAr ? (mainData?.settings?.gallery_tag_ar || mainData?.settings?.home_gallery_subtitle_ar || 'لمحة سريعة') : (mainData?.settings?.gallery_tag_en || mainData?.settings?.home_gallery_subtitle_en || 'Quick Glimpse')}
                      </span>
                      <h2 className="text-5xl font-serif">
                        {isAr ? (mainData?.settings?.gallery_title_ar || 'معرض الصور') : (mainData?.settings?.gallery_title_en || 'Visual Gallery')}
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                       {gallery.slice(0, 4).map((img: any) => (
                         <div key={img.id} className="aspect-[4/3] rounded-3xl overflow-hidden shadow-lg group">
                            <img src={img.url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
                         </div>
                       ))}
                    </div>
                    <Link to={getFullPath(mainData?.settings, isAr, 'gallery', 'gallery')} className="inline-flex items-center gap-3 border-2 border-blue-600 text-blue-600 px-10 py-5 rounded-full font-bold uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all">
                       {isAr ? (mainData?.settings?.home_gallery_button_ar || 'مشاهدة معرض الصور') : (mainData?.settings?.home_gallery_button_en || 'View the Gallery')}
                    </Link>
                 </div>
              </section>

              {/* LOCATION SECTION (HOME) */}
              <section id="location" className="py-24 bg-white overflow-hidden no-custom-fs">
                <div className="max-w-[1600px] mx-auto px-6 space-y-16">
                   <div className="text-center space-y-4">
                     <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-sm">
                       {isAr ? 'الموقع' : 'Location'}
                     </span>
                     <h2 className="text-5xl font-serif">
                       {isAr ? (mainData?.settings?.home_location_ar || 'موقعنا') : (mainData?.settings?.home_location_en || 'Our Location')}
                     </h2>
                   </div>
                   
                   <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                     <div className={cn("lg:col-span-4 space-y-8", isAr && "text-right")} dir={isAr ? "rtl" : "ltr"}>
                       <div className="space-y-4">
                         <h3 className="text-2xl font-bold text-gray-900">
                           {isAr ? 'كيف تصل إلينا' : 'How to reach us'}
                         </h3>
                         <p className="text-gray-600 leading-relaxed text-lg">
                           {isAr ? 'نحن في موقع استراتيجي يسهل الوصول إليه من عدة طرق رئيسية.' : 'We are in a strategic location easily accessible from major roads.'}
                         </p>
                       </div>
                       
                       {locations && locations.length > 0 && (
                         <div className="space-y-6">
                           <h4 className="text-lg font-bold text-gray-900 border-b pb-4">
                             {isAr ? 'أهم المعالم القريبة' : 'Most Known Areas Around'}
                           </h4>
                           <div className="space-y-4">
                             {locations.map((loc: any, idx: number) => (
                               <div key={loc.location_key || idx} className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl hover:bg-blue-50 transition-colors border border-gray-100">
                                 <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                                   <LucideIcon name={loc.location_icon} className="w-6 h-6" />
                                 </div>
                                 <span className="font-bold text-gray-800 text-lg">
                                   {isAr ? loc.location_ar : loc.location_en}
                                 </span>
                               </div>
                             ))}
                           </div>
                         </div>
                       )}
                     </div>

                     <div className="lg:col-span-8">
                       <div 
                         className="h-[500px] lg:h-[600px] w-full rounded-[40px] overflow-hidden shadow-2xl border-8 border-gray-100 relative iframe-container"
                         dangerouslySetInnerHTML={{ 
                           __html: mainData?.settings?.map_html || '' 
                         }}
                       />
                     </div>
                   </div>
                </div>
              </section>
            </>
          } />
          <Route path={getRelativePath(mainData?.settings, isAr, 'about', 'about')} element={<AboutPage settings={mainData?.settings} lang={lang} />} />
          <Route path={getRelativePath(mainData?.settings, isAr, 'facilities', 'facilities')} element={<FacilitiesPage features={whyFeatures} settings={mainData?.settings} lang={lang} />} />
          <Route path={getRelativePath(mainData?.settings, isAr, 'gallery', 'gallery')} element={<GalleryPage gallery={gallery} settings={mainData?.settings} lang={lang} />} />
          <Route path={getRelativePath(mainData?.settings, isAr, 'units', 'packages')} element={<UnitsPage units={units} settings={mainData?.settings} lang={lang} onBook={(name) => setBookingItem(name)} />} />
          <Route path="units/*" element={<Navigate to={getFullPath(mainData?.settings, isAr, 'units', 'packages')} replace />} />
          <Route path={getRelativePath(mainData?.settings, isAr, 'contact', 'contact')} element={<ContactPage settings={mainData?.settings} lang={lang} />} />
          <Route path={getRelativePath(mainData?.settings, isAr, 'news', 'news')} element={<NewsList news={mainData?.news || []} settings={mainData?.settings} lang={lang} />} />
          <Route path={getRelativePath(mainData?.settings, isAr, 'news', 'news') + "/:slug"} element={<NewsDetail news={mainData?.news || []} lang={lang} settings={mainData?.settings} />} />
          <Route path={getRelativePath(mainData?.settings, isAr, 'units', 'packages') + "/:id"} element={<UnitDetails lang={lang} settings={mainData?.settings} units={mainData?.units} />} />
          <Route path={getRelativePath(mainData?.settings, isAr, 'partners', 'partners')} element={<LogosPage type="partners" lang={lang} settings={mainData?.settings} logos={(mainData?.logos || []).filter((l: any) => l.type?.toLowerCase() === 'partner')} />} />
          <Route path={getRelativePath(mainData?.settings, isAr, 'clients', 'clients')} element={<LogosPage type="clients" lang={lang} settings={mainData?.settings} logos={(mainData?.logos || []).filter((l: any) => l.type?.toLowerCase() === 'client')} />} />
          <Route path="/portfolio" element={<Navigate to={`/${getRelativePath(mainData?.settings, isAr, 'clients', 'clients')}`} replace />} />
          <Route path="/data" element={<AdminDashboard />} />
        </Routes>
      </main>

      {/* FOOTER & CONTACT */}
      <footer id="contact" className="bg-gray-950 pt-24 pb-24 lg:pb-16 text-white text-center no-custom-fs">
        <div className="max-w-[1600px] mx-auto px-6 space-y-24">
          {/* Enhanced Single-Line Call to Action */}
          <div className="bg-blue-600 rounded-[32px] overflow-hidden shadow-2xl shadow-blue-500/20">
            <div className="px-8 py-12 md:py-16 flex flex-col lg:flex-row items-center justify-between gap-10 md:px-16 text-left">
              <div className={cn("space-y-4 max-w-3xl", isAr && "text-right")}>
                <h2 className={cn("text-3xl md:text-4xl lg:text-5xl font-serif text-white leading-tight", isAr && "font-arabic")}>
                  {isAr 
                    ? (mainData?.settings?.footer_ready_ar || 'هل أنت مستعد لخطوتك القادمة؟') 
                    : (mainData?.settings?.footer_ready_en || 'Ready for your new journey?')}
                </h2>
                <p className="text-white text-lg font-bold drop-shadow-lg opacity-100">
                  {isAr 
                    ? (mainData?.settings?.footer_desc_ar || 'تواصل معنا لمعرفة العروض المتاحة وخطط السداد.') 
                    : (mainData?.settings?.footer_desc_en || 'Contact us today to explore available units and payment options.')}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 shrink-0">
                <a href={`tel:${mainData?.settings?.contact_phone || '+2010000000'}`} className="flex items-center justify-center gap-3 bg-white text-blue-600 px-10 py-5 rounded-full font-bold transition-all hover:bg-[var(--color-blue-400)] hover:text-white hover:scale-105 active:scale-95 shadow-xl border-2 border-white">
                  <Phone className="w-5 h-5" />
                  <span dir="ltr">{mainData?.settings?.contact_phone || '+20 100 000 000'}</span>
                </a>
                <button 
                  onClick={() => setBookingItem('Footer CTA')}
                  className="flex items-center justify-center gap-3 bg-white text-blue-600 px-10 py-5 rounded-full font-bold transition-all hover:bg-[var(--color-blue-400)] hover:text-white hover:scale-105 active:scale-95 shadow-xl border-2 border-white"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>{isAr ? (mainData?.settings?.meet_an_expert_button_text_ar || 'تواصل معنا') : (mainData?.settings?.meet_an_expert_button_text_en || 'Meet an Expert')}</span>
                </button>
              </div>
            </div>
          </div>

          <div className={cn("grid grid-cols-1 md:grid-cols-4 gap-12", isAr ? "text-right" : "text-left")} dir={isAr ? "rtl" : "ltr"}>
            <div className="space-y-6">
              <h3 className="text-xl font-bold uppercase tracking-widest border-b border-white/20 pb-2 inline-block text-white">
                {isAr 
                  ? (mainData?.settings?.footer_title_1_ar || 'عن الشركة') 
                  : (mainData?.settings?.footer_title_1_en || 'About Us')}
              </h3>
              <p className="text-white text-sm leading-relaxed whitespace-pre-wrap">
                {isAr ? mainData?.settings?.footer_about_us_ar : mainData?.settings?.footer_about_us_en}
              </p>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-bold uppercase tracking-widest border-b border-white/20 pb-2 inline-block text-white">
                {isAr 
                  ? (mainData?.settings?.footer_title_2_ar || 'الباقات') 
                  : (mainData?.settings?.footer_title_2_en || 'Packages')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {units.map((unit: any) => (
                  <Link 
                    key={unit.id} 
                    to={getFullPath(mainData?.settings, isAr, 'units', 'packages') + `/${unit.id}`}
                    className="text-white hover:text-blue-200 transition-colors text-sm font-medium"
                  >
                    {isAr ? unit.name_ar : unit.name_en}
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-bold uppercase tracking-widest border-b border-white/20 pb-2 inline-block text-white">
                {isAr 
                  ? (mainData?.settings?.footer_title_4_ar || 'روابط سريعة') 
                  : (mainData?.settings?.footer_title_4_en || 'Quick Links')}
              </h3>
              <div className="flex flex-col gap-3">
                <Link to={getFullPath(mainData?.settings, isAr, 'partners', 'partners')} className="text-white hover:text-blue-200 transition-colors text-sm font-medium">
                  {isAr ? (mainData?.settings?.nav_partners_ar || 'الشركاء') : (mainData?.settings?.nav_partners_en || 'Partners')}
                </Link>
                <Link to={getFullPath(mainData?.settings, isAr, 'clients', 'clients')} className="text-white hover:text-blue-200 transition-colors text-sm font-medium">
                  {isAr ? (mainData?.settings?.nav_clients_ar || 'العملاء') : (mainData?.settings?.nav_clients_en || 'Clients')}
                </Link>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-bold uppercase tracking-widest border-b border-white/20 pb-2 inline-block text-white">
                {isAr 
                  ? (mainData?.settings?.footer_title_3_ar || 'اتصل بنا') 
                  : (mainData?.settings?.footer_title_3_en || 'Contact Us')}
              </h3>
              <div className="space-y-4 text-sm text-white">
                {mainData?.settings?.contact_phone && (
                  <a href={`tel:${mainData.settings.contact_phone}`} className="flex items-center gap-3 hover:text-blue-200 transition-colors">
                    <Phone className="w-4 h-4 text-blue-400" />
                    <span dir="ltr" className="text-white font-medium">{mainData.settings.contact_phone}</span>
                  </a>
                )}
                {mainData?.settings?.contact_email && (
                  <a href={`mailto:${mainData.settings.contact_email}`} className="hidden md:flex items-center gap-3 hover:text-blue-200 transition-colors">
                    <Mail className="w-4 h-4 text-blue-400" />
                    <span className="text-white font-medium">{mainData.settings.contact_email}</span>
                  </a>
                )}
                {(isAr ? mainData?.settings?.address_ar : mainData?.settings?.address_en) && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <span className="text-white font-medium">{isAr ? mainData.settings.address_ar : mainData.settings.address_en}</span>
                  </div>
                )}
                <div className="flex gap-4 pt-4 border-t border-white/10">
                  {(mainData?.settings?.social_facebook || mainData?.settings?.social_fb) && (
                    <a href={mainData.settings.social_facebook || mainData.settings.social_fb} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400 transition-colors">
                      <Facebook className="w-5 h-5" />
                    </a>
                  )}
                  {(mainData?.settings?.social_instagram || mainData?.settings?.social_ig) && (
                    <a href={mainData.settings.social_instagram || mainData.settings.social_ig} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400 transition-colors">
                      <Instagram className="w-5 h-5" />
                    </a>
                  )}
                  {(mainData?.settings?.social_linkedin || mainData?.settings?.social_li) && (
                    <a href={mainData.settings.social_linkedin || mainData.settings.social_li} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400 transition-colors">
                      <Linkedin className="w-5 h-5" />
                    </a>
                  )}
                  {mainData?.settings?.social_x && (
                    <a href={mainData.settings.social_x} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400 transition-colors">
                      <Twitter className="w-5 h-5" />
                    </a>
                  )}
                  {(mainData?.settings?.social_youtube || mainData?.settings?.social_yt) && (
                    <a href={mainData.settings.social_youtube || mainData.settings.social_yt} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400 transition-colors">
                      <Youtube className="w-5 h-5" />
                    </a>
                  )}
                  {mainData?.settings?.social_tiktok && (
                    <a href={mainData.settings.social_tiktok} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400 transition-colors">
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.9-.32-1.98-.23-2.81.31-.75.42-1.24 1.25-1.33 2.1-.1.7.1 1.41.53 1.98.5.73 1.45 1.13 2.34 1.01.81-.07 1.55-.54 1.9-1.27.33-.62.4-1.34.39-2.04-.01-3.35-.01-6.7 0-10.05v-.01z"/></svg>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-24 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-8 text-white text-sm font-bold uppercase tracking-widest">
            <div className="flex items-center gap-2 text-white">
              {mainData?.settings?.logo_dark_url ? (
                <img src={mainData.settings.logo_dark_url} alt="Logo" className="h-10 w-auto object-contain" referrerPolicy="no-referrer" />
              ) : mainData?.settings?.logo_url ? (
                <img src={mainData.settings.logo_url} alt="Logo" className="h-10 w-auto object-contain" referrerPolicy="no-referrer" />
              ) : (
                <div className="flex items-center gap-2">
                  <Building2 className="w-6 h-6 text-white" />
                  <span className="text-white">{isAr ? (mainData?.settings?.site_name_ar || 'ميج بومب') : (mainData?.settings?.site_name_en || 'megpump.com')}</span>
                </div>
              )}
            </div>
            <span className="text-white opacity-60 font-normal">&copy; {new Date().getFullYear()} {isAr ? 'جميع الحقوق محفوظة' : 'All Rights Reserved'}</span>
            <div className="flex justify-center md:justify-end gap-6 text-white">
             {(mainData?.settings?.social_facebook || mainData?.settings?.social_fb) && (
               <a href={mainData.settings.social_facebook || mainData.settings.social_fb} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400 transition-all transform hover:scale-110 opacity-80 hover:opacity-100">
                 <Facebook className="w-6 h-6" />
               </a>
             )}
              {(mainData?.settings?.social_instagram || mainData?.settings?.social_ig) && (
                <a href={mainData.settings.social_instagram || mainData.settings.social_ig} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400 transition-all transform hover:scale-110 opacity-80 hover:opacity-100">
                  <Instagram className="w-6 h-6" />
                </a>
              )}
              {(mainData?.settings?.social_linkedin || mainData?.settings?.social_li) && (
                <a href={mainData.settings.social_linkedin || mainData.settings.social_li} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400 transition-all transform hover:scale-110 opacity-80 hover:opacity-100">
                  <Linkedin className="w-6 h-6" />
                </a>
              )}
              {mainData?.settings?.social_x && (
                <a href={mainData.settings.social_x} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400 transition-all transform hover:scale-110 opacity-80 hover:opacity-100">
                  <Twitter className="w-6 h-6" />
                </a>
              )}
              {(mainData?.settings?.social_youtube || mainData?.settings?.social_yt) && (
                <a href={mainData.settings.social_youtube || mainData.settings.social_yt} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400 transition-all transform hover:scale-110 opacity-80 hover:opacity-100">
                  <Youtube className="w-6 h-6" />
                </a>
              )}
              {mainData?.settings?.social_tiktok && (
                <a href={mainData.settings.social_tiktok} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-400 transition-all transform hover:scale-110 opacity-80 hover:opacity-100">
                  <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.9-.32-1.98-.23-2.81.31-.75.42-1.24 1.25-1.33 2.1-.1.7.1 1.41.53 1.98.5.73 1.45 1.13 2.34 1.01.81-.07 1.55-.54 1.9-1.27.33-.62.4-1.34.39-2.04-.01-3.35-.01-6.7 0-10.05v-.01z"/></svg>
                </a>
              )}
            </div>
          </div>
        </div>
      </footer>

      <MobileNavbar lang={lang} settings={mainData?.settings} />
      <FloatingActions settings={mainData?.settings} />

      <BookingModal lang={lang} isOpen={!!bookingItem} itemName={bookingItem || ''} onClose={() => setBookingItem(null)} settings={mainData?.settings} />
    </div>
  );
}

function AdminDashboard() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('admin_token'));
  const [sheets, setSheets] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);
  const [message, setMessage] = useState('');
  const [showCacheStats, setShowCacheStats] = useState(false);
  const [cacheStats, setCacheStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [settingsActiveTab, setSettingsActiveTab] = useState('Global');
  const [searchQuery, setSearchQuery] = useState('');

  const settingsCategories = [
    'All', 'Global', 'Home', 'About', 'Gallery', 'Packages', 'News', 'Contact', 'Navigation', 'Footer', 'Typography', 'Styling', 'SEO', 'Social Media', 'Pages'
  ];

  const getCategory = (key: string) => {
    const k = (key || '').toLowerCase();
    if (k.includes('font_size') || k.includes('font_family') || k.includes('typography')) return 'Typography';
    if (k.startsWith('hero_') || k.startsWith('home_') || k.startsWith('slideshow_') || k.startsWith('live_')) return 'Home';
    if (k.startsWith('about_')) return 'About';
    if (k.startsWith('gallery_')) return 'Gallery';
    if (k.startsWith('units_') || k.startsWith('package_') || k.startsWith('packages_')) return 'Packages';
    if (k.startsWith('news_')) return 'News';
    if (k.startsWith('contact_') || k.startsWith('address_') || k.startsWith('map_') || k.startsWith('whatsapp_') || k.startsWith('phone_')) return 'Contact';
    if (k.startsWith('nav_')) return 'Navigation';
    if (k.startsWith('footer_')) return 'Footer';
    if (k.startsWith('url_')) return 'URLs';
    if (k.startsWith('seo_')) return 'SEO';
    if (k.startsWith('brand_') || k.startsWith('color_') || k.startsWith('accent_') || k.startsWith('bg_')) return 'Styling';
    if (k.startsWith('social_') || k.includes('facebook') || k.includes('instagram') || k.includes('twitter')) return 'Social Media';
    if (k.includes('page_') || k.includes('section_')) return 'Pages';
    return 'Global';
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/all-data');
      if (!res.ok) throw new Error('Failed to fetch data');
      const data = await res.json();
      setSheets(data.sheets);
      if (!activeTab && Object.keys(data.sheets).length > 0) {
        setActiveTab(Object.keys(data.sheets)[0]);
      }
    } catch (err) {
      console.error(err);
      setMessage('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchAllData();
    }
  }, [isLoggedIn]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const username = formData.get('username');
    const password = formData.get('password');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('admin_token', data.token);
        setIsLoggedIn(true);
      } else {
        alert('Invalid credentials');
      }
    } catch (err) {
      alert('Login error');
    }
  };

  const handleUpdate = async () => {
    if (!activeTab || !sheets[activeTab]) return;
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/admin/update-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sheetName: activeTab,
          values: sheets[activeTab]
        })
      });
      if (res.ok) {
        setMessage('Saved successfully!');
      } else {
        throw new Error('Save failed');
      }
    } catch (err) {
      setMessage('Error saving data');
    } finally {
      setSaving(false);
    }
  };

  const handleClearCache = async () => {
    if (!confirm('Are you sure you want to clear the site cache? This will refresh all data and images from the source.')) return;
    setClearingCache(true);
    setMessage('');
    try {
      // Clear server-side cache
      const res = await fetch('/api/admin/clear-cache', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      // Clear all local browser cache
      localStorage.clear();
      
      if (res.ok) {
        const data = await res.json();
        setMessage(`Cache cleared! Images: ${data.clearedImages || 0}, Data: ${data.clearedData || 0} removed. Refreshing page...`);
        // Refresh to get new data
        setTimeout(() => window.location.reload(), 1500);
      } else {
        throw new Error('Failed to clear server cache');
      }
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setClearingCache(false);
    }
  };

  const fetchCacheStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch('/api/admin/cache-stats');
      if (res.ok) {
        const data = await res.json();
        setCacheStats(data);
      }
    } catch (err) {
      console.error('Error fetching cache stats:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    if (showCacheStats) {
      fetchCacheStats();
    }
  }, [showCacheStats]);

  const handleCellChange = (rowIndex: number, colIndex: number, value: string) => {
    setSheets((prev: any) => {
      const updated = { ...prev };
      const sheetData = [...updated[activeTab]];
      sheetData[rowIndex] = [...sheetData[rowIndex]];
      sheetData[rowIndex][colIndex] = value;
      updated[activeTab] = sheetData;
      return updated;
    });
  };

  const addRow = () => {
    setSheets((prev: any) => {
      const updated = { ...prev };
      const sheetData = [...updated[activeTab]];
      const numCols = sheetData[0]?.length || 1;
      sheetData.push(new Array(numCols).fill(''));
      updated[activeTab] = sheetData;
      return updated;
    });
  };

  const deleteRow = (index: number) => {
    if (index === 0) return; // Prevent deleting header
    if (!confirm('Are you sure?')) return;
    setSheets((prev: any) => {
      const updated = { ...prev };
      const sheetData = [...updated[activeTab]];
      sheetData.splice(index, 1);
      updated[activeTab] = sheetData;
      return updated;
    });
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md space-y-6">
          <h1 className="text-2xl font-bold text-center">Admin Login</h1>
          <div className="space-y-4">
            <input name="username" type="text" placeholder="Username" required className="w-full px-4 py-3 border rounded-xl" />
            <input name="password" type="password" placeholder="Password" required className="w-full px-4 py-3 border rounded-xl" />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-colors">
            Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r flex flex-col h-screen sticky top-0 overflow-hidden">
        <div className="p-6 border-b flex items-center justify-between">
          <h2 className="font-bold text-xl">Dashboard</h2>
          <button onClick={() => { localStorage.removeItem('admin_token'); setIsLoggedIn(false); }} className="text-red-500 hover:text-red-700">
            <LucideIcons.LogOut className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-grow overflow-y-auto pt-4">
          <div className="px-6 mb-4">
            <button 
              onClick={() => setShowCacheStats(!showCacheStats)}
              className={cn(
                "w-full flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all",
                showCacheStats ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              )}
            >
              <LucideIcons.Zap className="w-4 h-4" />
              {showCacheStats ? "Hide Cache Report" : "Cache Report"}
            </button>
          </div>
          <div className="h-px bg-gray-100 mb-4 mx-6" />
          {sheets && Object.keys(sheets).map(tab => (
            <button 
              key={tab} 
              onClick={() => setActiveTab(tab)}
              className={cn("w-full text-left px-6 py-3 text-sm font-medium transition-colors border-l-4", activeTab === tab ? "bg-blue-50 text-blue-600 border-blue-600" : "text-gray-500 border-transparent hover:bg-gray-50")}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-grow p-8 overflow-x-auto overflow-y-auto h-screen">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1">
              <h1 className="text-4xl font-bold tracking-tight text-gray-900">{activeTab}</h1>
              <p className="text-gray-500 text-sm">Manage your website content through Google Sheets.</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative">
                <LucideIcons.Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Search settings..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white border rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-blue-600/20 outline-none w-64"
                />
              </div>
              
              {message && <motion.span initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className={cn("text-sm font-bold px-4 py-2 rounded-lg bg-white shadow-sm border", message.includes('Error') ? "text-red-600 border-red-100" : "text-green-600 border-green-100")}>{message}</motion.span>}
              
              <button 
                onClick={handleClearCache}
                disabled={clearingCache}
                className="bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-xl font-bold hover:bg-gray-50 disabled:opacity-50 flex items-center gap-2 transition-all active:scale-95"
              >
                {clearingCache ? <LucideIcons.RefreshCw className="w-4 h-4 animate-spin" /> : <LucideIcons.Trash2 className="w-4 h-4" />}
                {clearingCache ? 'Clearing...' : 'Clear Cache'}
              </button>

              <button 
                onClick={handleUpdate} 
                disabled={saving}
                className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all active:scale-95"
              >
                {saving ? < LucideIcons.RefreshCw className="w-4 h-4 animate-spin" /> : <LucideIcons.Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>

          {showCacheStats && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="bg-white rounded-[32px] border border-gray-100 p-8 space-y-6 shadow-sm overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
                    <LucideIcons.Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Cache Report</h3>
                    <p className="text-sm text-gray-500">Live view of server-side state components.</p>
                  </div>
                </div>
                <button onClick={fetchCacheStats} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                  <LucideIcons.RefreshCw className={cn("w-5 h-5 text-gray-400", loadingStats && "animate-spin")} />
                </button>
              </div>

              {loadingStats && !cacheStats ? (
                <div className="py-12 flex justify-center">
                  <LucideIcons.Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                </div>
              ) : cacheStats ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b pb-2">
                      <h4 className="font-bold flex items-center gap-2 text-blue-900">
                        <LucideIcons.Database className="w-4 h-4 text-blue-600" />
                        Data Cache
                      </h4>
                      <span className="text-[10px] font-bold uppercase tracking-widest bg-blue-50 text-blue-600 px-2 py-1 rounded">TTL: 5 MIN</span>
                    </div>
                    {cacheStats.data && cacheStats.data.length > 0 ? (
                      <div className="space-y-3">
                        {cacheStats.data.map((item: any, i: number) => (
                          <div key={i} className="bg-gray-50 p-4 rounded-2xl text-sm flex items-center justify-between border border-gray-100">
                            <span className="font-medium text-gray-700">{item.id}</span>
                            <div className="text-right">
                              <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Expires in</p>
                              <p className="font-mono text-blue-600 font-bold">
                                {Math.max(0, Math.round((item.expiresAt - Date.now()) / 1000))}s
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 italic py-4">No data cached.</p>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b pb-2">
                      <h4 className="font-bold flex items-center gap-2 text-blue-900">
                        <LucideIcons.Image className="w-4 h-4 text-purple-600" />
                        Image Cache
                      </h4>
                      <span className="text-[10px] font-bold uppercase tracking-widest bg-purple-50 text-purple-600 px-2 py-1 rounded">TTL: 24 HR</span>
                    </div>
                    {cacheStats.images && cacheStats.images.length > 0 ? (
                      <div className="max-h-[300px] overflow-y-auto pr-2 space-y-2 scrollbar-thin">
                        <p className="text-[10px] text-gray-400 mb-2">{cacheStats.images.length} items in memory</p>
                        {cacheStats.images.slice(0, 15).map((item: any, i: number) => (
                          <div key={i} className="bg-gray-50 p-3 rounded-xl text-[10px] flex items-center justify-between border border-transparent hover:border-purple-100 transition-colors">
                            <span className="font-mono truncate max-w-[200px] opacity-70">{item.id}</span>
                            <span className="text-purple-600 uppercase font-bold shrink-0">{item.contentType?.split('/')[1] || 'img'}</span>
                          </div>
                        ))}
                        {cacheStats.images.length > 15 && (
                          <p className="text-[10px] text-gray-400 text-center pt-2">... and {cacheStats.images.length - 15} more items</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 italic py-4">No images cached.</p>
                    )}
                  </div>
                </div>
              ) : null}
            </motion.div>
          )}

          {loading ? (
            <div className="min-h-[400px] bg-white rounded-[32px] border border-gray-100 flex flex-col items-center justify-center gap-4">
              <LucideIcons.RefreshCw className="w-10 h-10 text-blue-600 animate-spin" />
              <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Fetching Latest Data...</p>
            </div>
          ) : (
            sheets && activeTab && sheets[activeTab] && (
              <div className="space-y-8">
                {activeTab === 'Settings' ? (
                  <div className="space-y-8">
                    {/* Settings Category Tabs */}
                    <div className="flex flex-wrap gap-2 bg-gray-100/50 p-1.5 rounded-2xl w-fit">
                      {settingsCategories.map(cat => (
                        <button 
                          key={cat} 
                          onClick={() => { setSettingsActiveTab(cat); setSearchQuery(''); }}
                          className={cn(
                            "px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all", 
                            settingsActiveTab === cat ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:bg-white/50"
                          )}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {sheets['Settings'].slice(1)
                        .filter((row: any) => {
                          const matchesCategory = settingsActiveTab === 'All' ? true : getCategory(row[0]) === settingsActiveTab;
                          const matchesSearch = searchQuery ? (row[0] || '').toLowerCase().includes(searchQuery.toLowerCase()) || (row[1] || '').toLowerCase().includes(searchQuery.toLowerCase()) : true;
                          return searchQuery ? matchesSearch : matchesCategory;
                        })
                        .map((row: any) => {
                          const originalRowIndex = sheets['Settings'].findIndex((r: any) => r[0] === row[0]);
                          return (
                            <motion.div 
                              layout
                              key={row[0]} 
                              className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-md transition-all space-y-4"
                            >
                              <div className="flex items-center justify-between">
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">{row[0].replace(/_/g, ' ')}</label>
                                <LucideIcons.Settings className="w-3 h-3 text-gray-300" />
                              </div>
                              <textarea 
                                value={row[1] || ''}
                                onChange={(e) => handleCellChange(originalRowIndex, 1, e.target.value)}
                                className="w-full bg-gray-50/50 border-transparent focus:bg-white focus:ring-2 focus:ring-blue-600/10 rounded-xl px-4 py-3 text-sm min-h-[120px] outline-none transition-all resize-y font-medium text-gray-700"
                                placeholder={`Enter ${row[0]}...`}
                              />
                            </motion.div>
                          );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50/80 border-b">
                        <tr>
                          <th className="px-6 py-5 text-left font-bold text-gray-600 w-12 text-[10px] uppercase tracking-widest">#</th>
                          {sheets[activeTab][0].map((header: string, i: number) => (
                            <th key={header + i} className="px-6 py-5 text-left font-bold text-gray-600 min-w-[200px] text-[10px] uppercase tracking-widest">{header}</th>
                          ))}
                          <th className="px-6 py-5 text-right text-[10px] uppercase tracking-widest">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sheets[activeTab].slice(1).map((row: string[], rowIndex: number) => (
                          <tr key={rowIndex} className="border-b last:border-0 hover:bg-gray-50/50 transition-colors">
                            <td className="px-6 py-4 text-gray-400 font-mono text-xs">{rowIndex + 1}</td>
                            {row.map((cell, colIndex) => (
                              <td key={colIndex} className="px-4 py-3">
                                <textarea 
                                  value={cell || ''} 
                                  onChange={(e) => handleCellChange(rowIndex + 1, colIndex, e.target.value)}
                                  className="w-full bg-transparent border-transparent focus:border-blue-100 focus:bg-white rounded-xl px-3 py-2 outline-none min-h-[48px] transition-all resize-y"
                                  rows={1}
                                />
                              </td>
                            ))}
                            <td className="px-6 py-4 text-right">
                              <button onClick={() => deleteRow(rowIndex + 1)} className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-all">
                                <LucideIcons.Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="p-8 bg-gray-50/50 border-t flex justify-center">
                       <button onClick={addRow} className="flex items-center gap-3 bg-white border border-blue-100 text-blue-600 font-bold px-8 py-3 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                          <LucideIcons.Plus className="w-5 h-5" />
                          Add New Row
                       </button>
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

function LogosPage({ type, lang, settings, logos }: { type: 'partners' | 'clients', lang: 'en' | 'ar', settings: any, logos: any[] }) {
  const isAr = lang === 'ar';
  
  const seoTitle = isAr
    ? (type === 'partners' ? (settings?.seo_partners_title_ar || settings?.seo_title_partners_ar || `${settings?.site_name_ar || 'ميج بومب'} - ${settings?.nav_partners_ar || 'الشركاء'}`) : (settings?.seo_clients_title_ar || settings?.seo_title_clients_ar || `${settings?.site_name_ar || 'ميج بومب'} - ${settings?.nav_clients_ar || 'العملاء'}`))
    : (type === 'partners' ? (settings?.seo_partners_title_en || settings?.seo_title_partners_en || `${settings?.site_name_en || 'megpump.com'} - ${settings?.nav_partners_en || 'Partners'}`) : (settings?.seo_clients_title_en || settings?.seo_title_clients_en || `${settings?.site_name_en || 'megpump.com'} - ${settings?.nav_clients_en || 'Clients'}`));
    
  const seoDesc = isAr
    ? (type === 'partners' ? settings?.seo_partners_desc_ar : settings?.seo_clients_desc_ar)
    : (type === 'partners' ? settings?.seo_partners_desc_en : settings?.seo_clients_desc_en);
    
  const seoKeywords = isAr
    ? (type === 'partners' ? settings?.seo_partners_keywords_ar : settings?.seo_clients_keywords_ar)
    : (type === 'partners' ? settings?.seo_partners_keywords_en : settings?.seo_clients_keywords_en);
    
  const ogImage = type === 'partners' ? settings?.seo_partners_og : settings?.seo_clients_og;

  const displayTitle = isAr
    ? (type === 'partners' ? (settings?.nav_partners_ar || 'الشركاء') : (settings?.nav_clients_ar || 'العملاء'))
    : (type === 'partners' ? (settings?.nav_partners_en || 'Partners') : (settings?.nav_clients_en || 'Clients'));

  return (
    <div className={cn("min-h-screen bg-white", isAr ? "font-arabic" : "font-sans")} dir={isAr ? "rtl" : "ltr"}>
      <Helmet>
        <title>{seoTitle}</title>
        {seoDesc && <meta name="description" content={seoDesc} />}
        {seoKeywords && <meta name="keywords" content={seoKeywords} />}
        {ogImage && <meta property="og:image" content={ogImage} />}
      </Helmet>
      <div className="max-w-[1600px] mx-auto px-6 py-24 space-y-16">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-serif">{displayTitle}</h1>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 text-center items-center">
          {logos.map((logo: any) => (
            <div key={logo.id} className="aspect-square bg-gray-50 rounded-2xl p-6 flex flex-col items-center justify-center grayscale hover:grayscale-0 transition-all border border-gray-100 group">
              <img src={logo.url} alt={displayTitle} className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
            </div>
          ))}
          {logos.length === 0 && (
            <div className="col-span-full py-20 text-center text-gray-400 italic">
              {isAr ? 'سيتم إضافة الشعارات قريباً' : 'Logos will be added soon'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function UnitDetails({ lang, settings, units }: { lang: 'en' | 'ar', settings: any, units: any[] | undefined }) {
  const { id } = useParams();
  const unit = units?.find(u => u.id === id) || EGYMAIL_UNITS.find(u => u.id === id);
  const isAr = lang === 'ar';
  const [bookingItem, setBookingItem] = useState<string | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  if (!unit) return (
    <div className="min-h-screen py-40 flex flex-col items-center justify-center gap-6">
      <h2 className="text-3xl font-bold">{isAr ? 'الباقة غير موجودة' : 'Package Not Found'}</h2>
      <Link to={getFullPath(settings, isAr, 'units', 'packages')} className="text-blue-600 font-bold hover:underline flex items-center gap-2">
        <ArrowRight className={cn("w-4 h-4", isAr && "rotate-180")} />
        {isAr ? 'العودة للباقات' : 'Back to Packages'}
      </Link>
    </div>
  );

  const unitSlides = unit.slides && unit.slides.length > 0 ? unit.slides : [unit.image];

  const nextSlide = () => setCurrentSlide(prev => (prev + 1) % unitSlides.length);
  const prevSlide = () => setCurrentSlide(prev => (prev - 1 + unitSlides.length) % unitSlides.length);

  const seoTitle = isAr ? `${settings?.site_name_ar || 'ميج بومب'} - ${unit.name_ar}` : `${settings?.site_name_en || 'megpump.com'} - ${unit.name_en}`;
  const seoDesc = isAr ? unit.description_ar : unit.description_en;
  const seoKeywords = isAr ? unit.keywords_ar : unit.keywords_en;

  return (
    <div className={cn("min-h-screen bg-white", isAr ? "font-arabic" : "font-sans")} dir={isAr ? "rtl" : "ltr"}>
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDesc} />
        {seoKeywords && <meta name="keywords" content={seoKeywords} />}
        {settings?.favicon_url && <link rel="icon" href={settings.favicon_url} />}
        {/* OpenGraph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDesc} />
        <meta property="og:image" content={unit.image} />
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDesc} />
        <meta name="twitter:image" content={unit.image} />
      </Helmet>
      
      <main className="max-w-[1600px] mx-auto px-6 py-12 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          <div className="space-y-8">
            <div className="relative group">
              <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-md px-6 py-2 rounded-full font-bold text-blue-900 text-sm z-10">
                {isAr 
                  ? (unit.units_tag_ar || settings?.units_tag_ar || 'تحت الإنشاء') 
                  : (unit.units_tag_en || settings?.units_tag_en || 'Off-Plan')}
              </div>
              <AnimatePresence mode="wait">
                <motion.img 
                  key={currentSlide}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  src={unitSlides[currentSlide]} 
                  className="w-full aspect-video object-cover rounded-[40px] shadow-2xl"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>
              
              {unitSlides.length > 1 && (
                <>
                  <button 
                    onClick={prevSlide}
                    className="absolute left-3 lg:left-6 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-md p-2 lg:p-3 rounded-full shadow-lg hover:bg-white transition-all lg:opacity-0 lg:group-hover:opacity-100"
                  >
                    <ChevronLeft className="w-5 h-5 lg:w-6 lg:h-6" />
                  </button>
                  <button 
                    onClick={nextSlide}
                    className="absolute right-3 lg:right-6 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-md p-2 lg:p-3 rounded-full shadow-lg hover:bg-white transition-all lg:opacity-0 lg:group-hover:opacity-100"
                  >
                    <ChevronRight className="w-5 h-5 lg:w-6 lg:h-6" />
                  </button>
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                    {unitSlides.map((_: any, i: number) => (
                      <button 
                        key={i} 
                        onClick={() => setCurrentSlide(i)}
                        className={cn(
                          "w-2.5 h-2.5 rounded-full transition-all",
                          currentSlide === i ? "bg-white w-8" : "bg-white/40"
                        )}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
            
            {settings?.package_stat?.toString().toLowerCase() !== 'no' && (
              <div className="grid grid-cols-3 gap-10">
                {[
                  { 
                    icon: <LucideIcon name={settings?.package_stat1_icon || 'Bed'} />, 
                    label: isAr ? (settings?.package_stat1_title_ar || 'غرف') : (settings?.package_stat1_title_en || 'Beds'), 
                    val: isAr ? unit.package_stat1_ar : unit.package_stat1_en 
                  },
                  { 
                    icon: <LucideIcon name={settings?.package_stat2_icon || 'Bath'} />, 
                    label: isAr ? (settings?.package_stat2_title_ar || 'حمامات') : (settings?.package_stat2_title_en || 'Baths'), 
                    val: isAr ? unit.package_stat2_ar : unit.package_stat2_en 
                  },
                  { 
                    icon: <LucideIcon name={settings?.package_stat3_icon || 'Square'} />, 
                    label: isAr ? (settings?.package_stat3_title_ar || 'مساحة') : (settings?.package_stat3_title_en || 'Area'), 
                    val: isAr ? unit.package_stat3_ar : unit.package_stat3_en
                  }
                ].map((item, i) => (
                  <div key={i} className="bg-gray-50 p-6 rounded-3xl text-center space-y-2" dir={isAr ? "rtl" : "ltr"}>
                      <div className="text-blue-600 flex justify-center">{item.icon}</div>
                      <div className="text-sm font-bold uppercase tracking-widest text-gray-500">{item.label}</div>
                      <div className="text-2xl font-bold">{item.val}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-12">
            <div className="space-y-6">
              <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-sm">{isAr ? (settings?.unit_architecture_button_text_ar || 'تفاصيل الوحدة') : (settings?.unit_architecture_button_text_en || 'Unit Architecture')}</span>
              <h1 className="text-6xl font-serif leading-tight">{isAr ? unit.name_ar : unit.name_en}</h1>
              <p className="text-4xl text-blue-600 font-bold">{isAr ? (unit.price_ar || unit.price_en) : unit.price_en}</p>
            </div>
            
            <FormattedText 
              className="space-y-6 text-xl text-gray-600 leading-relaxed border-t pt-10" 
              text={isAr 
                ? (unit.description_ar || 'نقدم لك تجربة معيشية استثنائية في هذه الوحدة المصممة بعناية فائقة. تتميز الوحدة بتقسيم ذكي للمساحات يضمن الخصوصية التامة لكل أفراد الأسرة.') 
                : (unit.description_en || 'We offer you an exceptional living experience in this meticulously designed unit. The unit features a smart layout that ensures complete privacy for every family member.')} 
            />

            <div className="flex flex-col sm:flex-row gap-6 pt-10">
              <button 
                onClick={() => document.getElementById('extra-features')?.scrollIntoView({ behavior: 'smooth' })} 
                className="flex-1 bg-blue-600 hover:bg-[var(--color-blue-400)] text-white font-bold py-6 rounded-[2rem] text-xl transition-all shadow-xl shadow-blue-600/30"
              >
                {isAr ? (settings?.unit_view_unit_details_button_text_ar || 'عرض تفاصيل الوحدة') : (settings?.unit_view_unit_details_button_text_en || 'View Unit Details')}
              </button>
              <button 
                onClick={() => setBookingItem(`${isAr ? unit.name_ar : unit.name_en} - Offer Requested`)} 
                className="flex-1 border-2 border-gray-200 bg-white hover:text-blue-600 text-gray-800 font-bold py-6 rounded-[2rem] text-xl transition-all"
              >
                {isAr ? (settings?.meet_an_expert_button_text_ar || settings?.unit_get_an_offer_button_text_ar || 'تواصل معنا') : (settings?.meet_an_expert_button_text_en || settings?.unit_get_an_offer_button_text_en || 'Meet an Expert')}
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* UNITS CALL TO ACTION BANNER (DETAILS) */}
      {(settings?.units_call_to_action_button_en || settings?.units_call_to_action_button_ar) && (
        <section className="bg-blue-600 py-20 text-white w-full">
          <div className="max-w-[1600px] mx-auto px-6 text-center space-y-8">
            <div className="max-w-3xl mx-auto space-y-4">
              <h2 className="text-4xl md:text-5xl font-serif leading-tight text-white">
                {isAr ? settings.units_call_to_action_header_ar : settings.units_call_to_action_header_en}
              </h2>
              <p className="text-white text-xl font-bold drop-shadow-lg opacity-100">
                {isAr ? settings.units_call_to_action_text_ar : settings.units_call_to_action_text_en}
              </p>
            </div>
            <div>
              <a 
                href={isAr ? (settings.units_call_to_action_url_ar || settings.units_call_to_action_url_en) : settings.units_call_to_action_url_en} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 bg-white text-blue-900 px-12 py-5 rounded-full font-bold uppercase tracking-widest hover:bg-[var(--color-blue-400)] hover:text-white transition-all shadow-2xl shadow-black/20"
              >
                <MessageCircle className="w-6 h-6 text-green-500 fill-green-500/10 shrink-0" />
                <span>{isAr ? settings.units_call_to_action_button_ar : settings.units_call_to_action_button_en}</span>
              </a>
            </div>
          </div>
        </section>
      )}

      {/* 2ND EXTRA SECTION */}
      {(isAr ? unit.unit_2nd_title_ar : unit.unit_2nd_title_en) && (
        <section id="extra-features" className="py-24 bg-gray-50">
          <div className="max-w-[1600px] mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            {/* Left Column (Start/Right in RTL): Image */}
            <div className="rounded-[40px] overflow-hidden shadow-2xl h-full min-h-[400px] lg:min-h-[600px]">
              <img 
                src={unit.unit_extra_image || 'https://images.unsplash.com/photo-1600607687940-c52fb0729a5c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80'} 
                alt={isAr ? unit.unit_2nd_title_ar : unit.unit_2nd_title_en}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            {/* Right Column (End/Left in RTL): Text */}
            <div className="space-y-8">
              <span className="text-blue-600 font-bold uppercase tracking-[0.3em] text-sm">
                {isAr ? 'مزايا إضافية' : 'Extra Features'}
              </span>
              <h2 className="text-4xl md:text-5xl font-serif text-gray-900 leading-tight">
                {isAr ? unit.unit_2nd_title_ar : unit.unit_2nd_title_en}
              </h2>
              <FormattedText 
                className="text-xl text-gray-600 leading-relaxed" 
                text={isAr ? unit.unit_2nd_description_ar : unit.unit_2nd_description_en} 
              />
            </div>
          </div>
        </section>
      )}

      <MobileNavbar lang={lang} settings={settings} />
      <FloatingActions settings={settings} />

      <BookingModal lang={lang} isOpen={!!bookingItem} itemName={bookingItem || ''} onClose={() => setBookingItem(null)} settings={settings} />
    </div>
  );
}


// --- SUBSITE COMPONENTS ---
function SubsiteLayout({ data, lang, children }: { data: any, lang: 'en' | 'ar', children: React.ReactNode }) {
  const isAr = lang === 'ar';
  const siteName = (isAr ? data.name_ar : data.name_en) || data.name_en || data.name_ar;
  const siteDesc = (isAr ? data.description_ar : data.description_en) || data.description_en || data.description_ar;
  const siteKeywords = (isAr ? data.keywords_ar : data.keywords_en) || data.keywords_en || data.keywords_ar;
  
  return (
    <div className={cn("min-h-screen bg-gray-50 text-gray-900", isAr ? "font-arabic" : "font-sans")} dir={isAr ? "rtl" : "ltr"}>
      <Helmet>
        <title>{siteName}</title>
        <meta name="description" content={siteDesc} />
        <meta name="keywords" content={siteKeywords} />
        <meta property="og:image" content={data.image_url} />
      </Helmet>

      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            {data.image_url && <img src={data.image_url} alt="Logo" className="h-10 w-10 rounded-full object-cover border" referrerPolicy="no-referrer" />}
            <span className="text-xl font-bold tracking-tight">{siteName}</span>
          </Link>
          <nav className="hidden md:flex gap-6">
            <Link to="/" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
              {isAr ? 'الرئيسية' : 'Home'}
            </Link>
            {data.pages?.map((page: any) => {
              const pageName = (isAr ? page.name_ar : page.name_en) || page.name_en || page.name_ar;
              return (
                <Link key={page.slug} to={`/${page.slug}`} className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
                  {pageName}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        {children}
      </main>
      
      <footer className="bg-white border-t mt-auto py-8">
        <div className="max-w-5xl mx-auto px-4 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} {siteName}. {isAr ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
        </div>
      </footer>
    </div>
  );
}

function SubsiteHome({ data, lang }: { data: any, lang: 'en' | 'ar' }) {
  const isAr = lang === 'ar';
  const siteName = (isAr ? data.name_ar : data.name_en) || data.name_en || data.name_ar;
  const siteDesc = (isAr ? data.description_ar : data.description_en) || data.description_en || data.description_ar;

  return (
    <div className="space-y-12">
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900">
          {siteName}
        </h1>
        <p className="text-lg sm:text-xl text-gray-600 leading-relaxed">
          {siteDesc}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.pages?.map((page: any) => {
          const outsideLink = isAr ? page.buttonlink_ar : page.buttonlink_en;
          const pageName = (isAr ? page.name_ar : page.name_en) || page.name_en || page.name_ar;
          const pageDesc = (isAr ? page.description_ar : page.description_en) || page.description_en || page.description_ar;
          
          return (
            <div key={page.slug} className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md border border-gray-100 transition-all flex flex-col h-full">
              <h3 className="text-xl font-bold mb-2 text-gray-900">
                {pageName}
              </h3>
              <p className="text-gray-600 line-clamp-3 mb-6 flex-grow">
                {pageDesc}
              </p>
              <div className="flex gap-3 mt-auto">
                <Link to={`/${page.slug}`} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded-lg text-center transition-colors text-sm">
                  {isAr ? 'عرض التفاصيل' : 'View Details'}
                </Link>
                {outsideLink && (
                  <a href={outsideLink} target="_blank" rel="noopener noreferrer" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg text-center transition-colors text-sm flex items-center justify-center gap-1">
                    {isAr ? 'رابط خارجي' : 'Outside Link'}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SubsitePage({ data, lang }: { data: any, lang: 'en' | 'ar' }) {
  const { slug } = useParams();
  const page = data.pages?.find((p: any) => p.slug === slug);
  const isAr = lang === 'ar';

  if (!page) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-gray-900">{isAr ? 'الصفحة غير موجودة' : 'Page not found'}</h2>
        <Link to="/" className="text-blue-600 hover:underline mt-4 inline-block">{isAr ? 'العودة للرئيسية' : 'Back to Home'}</Link>
      </div>
    );
  }

  const buttonLink = isAr ? page.buttonlink_ar : page.buttonlink_en;

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 sm:p-12 overflow-hidden">
      <Helmet>
        <title>{(isAr ? data.name_ar : data.name_en) || data.name_en || data.name_ar || 'megpump.com'} - {(isAr ? page.name_ar : page.name_en) || page.name_en || page.name_ar}</title>
        <meta name="description" content={(isAr ? page.description_ar : page.description_en) || page.description_en || page.description_ar} />
        <meta name="keywords" content={(isAr ? page.keywords_ar : page.keywords_en) || page.keywords_en || page.keywords_ar} />
      </Helmet>

      {page.image_url && (
        <img src={page.image_url} alt={isAr ? page.name_ar : page.name_en} className="w-full h-64 object-cover rounded-xl mb-8" referrerPolicy="no-referrer" />
      )}

      <h1 className="text-3xl sm:text-4xl font-bold mb-6 text-gray-900">
        {(isAr ? page.name_ar : page.name_en) || page.name_en || page.name_ar}
      </h1>
      
      <div className="prose prose-lg prose-blue max-w-none text-gray-600 mb-10">
        <FormattedText 
          className="leading-relaxed" 
          text={isAr ? page.description_ar : page.description_en} 
        />
        {page.htmlcode && (
          <div className="mt-8" dangerouslySetInnerHTML={{ __html: page.htmlcode }} />
        )}
      </div>

      {buttonLink && (
        <a 
          href={buttonLink} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
        >
          {isAr ? 'عرض الموقع' : 'View Site'}
          <ExternalLink className="w-5 h-5" />
        </a>
      )}
    </div>
  );
}

// --- APP ROUTER & SUBDOMAIN LOGIC ---
export default function App() {
  const [siteData, setSiteData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSiteData = async () => {
      try {
        setLoading(true);
        // Determine hostname
        const hostname = window.location.hostname;
        
        // Logic for main domains
        const isMainSite = hostname === 'megpump.com' || hostname === 'www.megpump.com' || 
                           hostname === 'egymail.net' || hostname === 'www.egymail.net' || 
                           hostname === 'elmsyf.com' || hostname === 'www.elmsyf.com' ||
                           hostname === 'localhost' || 
                           hostname.includes('run.app') ||
                           hostname.includes('.vercel.app') ||
                           hostname.includes('.ai.studio');

        if (isMainSite) {
          setSiteData({ type: 'main' });
          setLoading(false);
          return;
        }

        // Parse subdomain
        // e.g., en-shrka.egymail.net -> lang: en, subsite: shrka
        // e.g., shrka.egymail.net -> lang: ar, subsite: shrka
        let subsite = hostname.replace('.egymail.net', '').replace('.elmsyf.com', '').replace('.megpump.com', '').replace('.localhost', '');
        
        // Fallback for unrecognized hostnames
        if (subsite === hostname && !hostname.includes('egymail.net') && !hostname.includes('elmsyf.com') && !hostname.includes('megpump.com')) {
          setSiteData({ type: 'main' });
          setLoading(false);
          return;
        }
        let lang: 'en' | 'ar' = 'ar'; // Default to arabic

        if (subsite.startsWith('en-')) {
          lang = 'en';
          subsite = subsite.replace('en-', '');
        }

        const res = await fetch(`/api/subsite/${subsite}`);
        if (!res.ok) {
          let errorDetail = 'Make sure your backend/API is running.';
          try {
            const errData = await res.json();
            if (errData.error) errorDetail = errData.error;
          } catch (e) {}
          throw new Error(`API Error: ${res.status} - ${errorDetail}`);
        }
        
        const data = await res.json();
        setSiteData({ type: 'subsite', lang, data });
      } catch (err: any) {
        setError(err.message);
        setSiteData({ type: 'error', message: err.message });
      } finally {
        setLoading(false);
      }
    };

    fetchSiteData();
  }, []);

  if (loading) {
    return <PageLoader />;
  }

  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />
        {siteData?.type === 'error' ? (
          <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-center px-4">
            <h1 className="text-4xl font-bold text-red-600 mb-4">Error Loading Subsite</h1>
            <p className="text-gray-800 text-lg mb-2">{siteData.message}</p>
            <p className="text-gray-500 max-w-md">
              If you deployed this Vite app to Vercel, the Express backend (`/api/*`) is not running by default. 
              Vercel only serves the static frontend. You must configure Vercel Serverless Functions or use the Next.js migration.
            </p>
          </div>
        ) : siteData?.type === 'main' ? (
          <Routes>
            <Route path="/ar/*" element={<MainSite lang="ar" />} />
            <Route path="/*" element={<MainSite lang="en" />} />
          </Routes>
        ) : (
          <SubsiteLayout data={siteData.data} lang={siteData.lang}>
            <Routes>
              <Route path="/" element={<SubsiteHome data={siteData.data} lang={siteData.lang} />} />
              <Route path="/:slug" element={<SubsitePage data={siteData.data} lang={siteData.lang} />} />
            </Routes>
          </SubsiteLayout>
        )}
      </BrowserRouter>
    </HelmetProvider>
  );
}
