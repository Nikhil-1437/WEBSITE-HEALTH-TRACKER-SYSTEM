import { Activity, Clock, Globe, LogOut, RefreshCw, TrendingUp, AlertCircle, Server, Plus, X, Check, Loader2, Bell, BellOff } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { AuthPage } from './Pages/AuthPage';
import { FilterBar } from './components/FilterBar';
import { LatencyChart } from './components/LatencyChart';
import { StatsCard } from './components/StatsCard';
import { UptimeChart } from './components/UptimeChart';
import { WebsiteCard } from './components/WebsiteCard';
import { authService } from './services/AuthenticationService';
import { monitoringService } from './services/monitoringService';
import { UptimeCheck, UptimeStatistics, Website } from './types/monitoring';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!authService.getToken());
  const [websites, setWebsites] = useState<Website[]>([]);
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState<number>(7);
  const [uptimeChecks, setUptimeChecks] = useState<UptimeCheck[]>([]);
  const [statistics, setStatistics] = useState<UptimeStatistics[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [previousStatuses, setPreviousStatuses] = useState<Record<number, string>>({});
  const [notifications, setNotifications] = useState<Array<{id: number; websiteName: string; url: string; timestamp: Date}>>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationIdRef = useRef(0);

  const loadData = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setError(null);
    try {
      const websitesData = await monitoringService.getWebsites();
      setWebsites(websitesData);

      // Check for status changes (website down alerts)
      websitesData.forEach((website) => {
        const previousStatus = previousStatuses[website.id];
        const currentStatus = website.status;
        
        // If status changed to 'down' and wasn't down before
        if (currentStatus === 'down' && previousStatus && previousStatus !== 'down') {
          const newNotification = {
            id: ++notificationIdRef.current,
            websiteName: website.name,
            url: website.url,
            timestamp: new Date()
          };
          setNotifications(prev => [newNotification, ...prev].slice(0, 10));
        }
      });
      
      // Update previous statuses
      const newStatuses: Record<number, string> = {};
      websitesData.forEach((website) => {
        newStatuses[website.id] = website.status || 'up';
      });
      setPreviousStatuses(newStatuses);

      const selected = websitesData.find(w => w.id === selectedWebsiteId) || websitesData[0];

      if (selected) {
        const selectedUrl = selected.url;
        const [checks, stats] = await Promise.all([
          monitoringService.getUptimeChecks(selectedUrl, dateRange),
          monitoringService.getStatistics(selectedUrl, dateRange),
        ]);
        setUptimeChecks(checks);
        setStatistics(stats);
      }
    } catch (err) {
      const error = err as Error;
      setError(error instanceof Error ? error.message : 'Failed to load monitoring data.');
      if (error.message.includes('401') || error.message.includes('token')) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };
  
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleAddWebsite = async () => {
    if (!newName || !newUrl) return;
    try {
      setAdding(true);
      await monitoringService.addWebsite(newName, newUrl);
      setNewName('');
      setNewUrl('');
      await loadData();
    } catch (e) {
      const err = e as Error;
      setError(err.message || 'Failed to add website');
    } finally {
      setAdding(false);
    }
  };
  
  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setLoading(true);
  };

  const handleLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setWebsites([]);
  };

  useEffect(() => {
    loadData();
  }, [isAuthenticated, selectedWebsiteId, dateRange]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isAuthenticated) loadData();
    }, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated, selectedWebsiteId, dateRange]);

  const selectedWebsite = websites.find(w => w.id === selectedWebsiteId);

  const calculateStats = () => {
    if (websites.length === 0) {
      return { totalWebsites: 0, operational: 0, avgUptime: 0, avgResponseTime: 0 };
    }
    const activeWebsites = websites.filter(w => w.status !== 'down');
    const totalUptime =
      websites.reduce((sum, w) => sum + (typeof w.uptime === 'number' ? w.uptime : 0), 0) / websites.length;
    const avgResponseTime =
      activeWebsites.length > 0
        ? activeWebsites.reduce((sum, w) => sum + (typeof w.responseTime === 'number' ? w.responseTime : 0), 0) /
          activeWebsites.length
        : 0;
    return {
      totalWebsites: websites.length,
      operational: activeWebsites.length,
      avgUptime: totalUptime,
      avgResponseTime: avgResponseTime,
    };
  };

  const stats = calculateStats();
  
  if (!isAuthenticated) {
    return <AuthPage onLoginSuccess={handleLoginSuccess} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-success-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-primary-500/10 to-transparent rounded-full blur-3xl" />
        </div>
        
        <div className="relative z-10">
          <div className="relative">
            {/* Animated rings */}
            <div className="absolute inset-0 w-24 h-24 bg-primary-500/30 rounded-full animate-ping opacity-75" />
            <div className="absolute inset-2 w-20 h-20 bg-primary-400/40 rounded-full animate-pulse" />
            <div className="relative w-24 h-24 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full shadow-lg shadow-primary-500/50 flex items-center justify-center">
              <Activity className="w-10 h-10 text-white animate-pulse" />
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-2">Uptime Monitor</h2>
            <p className="text-surface-400">Loading your dashboard</p>
            
            {/* Animated dots */}
            <div className="flex items-center justify-center gap-1 mt-4">
              <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-primary-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 -right-4 w-96 h-96 bg-success-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-primary-500/5 to-transparent rounded-full blur-3xl" />
        {/* Floating particles */}
        <div className="absolute top-20 left-1/4 w-2 h-2 bg-primary-400/30 rounded-full animate-float" />
        <div className="absolute bottom-1/3 right-1/4 w-3 h-3 bg-success-400/20 rounded-full animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/3 right-1/3 w-2 h-2 bg-primary-400/20 rounded-full animate-float" style={{ animationDelay: '2s' }} />
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 relative">
          {/* Background decoration */}
          <div className="absolute -top-4 -right-4 w-32 h-32 bg-primary-500/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-2 -left-2 w-24 h-24 bg-success-500/10 rounded-full blur-xl" />
          
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="p-3 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl shadow-lg shadow-primary-500/25">
                  <Activity className="w-8 h-8 text-white" />
                </div>
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-success-500 rounded-full border-2 border-white animate-pulse" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Uptime Monitor</h1>
                <p className="text-surface-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-success-400 rounded-full animate-pulse" />
                  Real-time monitoring
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Notifications Button */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="btn-secondary relative"
                >
                  {notifications.length > 0 ? (
                    <Bell className="w-4 h-4 mr-2" />
                  ) : (
                    <BellOff className="w-4 h-4 mr-2 text-surface-400" />
                  )}
                  <span className="hidden sm:inline">
                    {notifications.length > 0 ? `Alerts (${notifications.length})` : 'Alerts'}
                  </span>
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-danger-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                      {notifications.length}
                    </span>
                  )}
                </button>
                
                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-surface-800/95 backdrop-blur-md rounded-xl shadow-xl border border-white/10 z-50 overflow-hidden animate-in-scale">
                    <div className="p-3 bg-gradient-to-r from-danger-500 to-danger-600 text-white">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        Downtime Alerts
                      </h3>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-surface-400">
                          <BellOff className="w-10 h-10 mx-auto mb-2 text-surface-500" />
                          <p>No alerts yet</p>
                          <p className="text-sm">We'll notify you when a website goes down</p>
                        </div>
                      ) : (
                        notifications.map((notification) => (
                          <div 
                            key={notification.id} 
                            className="p-4 border-b border-white/10 hover:bg-white/5 transition-colors"
                          >
                            <div className="flex items-start gap-3">
                              <div className="p-2 bg-danger-500/20 rounded-lg">
                                <AlertCircle className="w-4 h-4 text-danger-400" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-white truncate">
                                  {notification.websiteName}
                                </p>
                                <p className="text-sm text-danger-400 font-medium">
                                  Website is DOWN!
                                </p>
                                <p className="text-xs text-surface-400 mt-1">
                                  {notification.url}
                                </p>
                                <p className="text-xs text-surface-400 mt-1">
                                  {notification.timestamp.toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    {notifications.length > 0 && (
                      <div className="p-3 border-t border-white/10 bg-surface-800/50">
                        <button 
                          onClick={() => {
                            setNotifications([]);
                            setShowNotifications(false);
                          }}
                          className="w-full text-sm text-surface-300 hover:text-white flex items-center justify-center gap-2"
                        >
                          <X className="w-4 h-4" />
                          Clear all alerts
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <button 
                onClick={handleRefresh} 
                disabled={refreshing} 
                className="btn-secondary group"
              >
                <RefreshCw className={`w-4 h-4 mr-2 group-hover:rotate-180 transition-transform duration-500 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              <button 
                onClick={handleLogout} 
                className="btn-danger"
              >
                <LogOut className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
        
        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-danger-500/20 border border-danger-500/30 rounded-xl flex items-start gap-3 backdrop-blur-sm">
            <AlertCircle className="w-5 h-5 text-danger-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-danger-200">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="text-danger-400 hover:text-danger-300">
              <span className="sr-only">Dismiss</span>
              ×
            </button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="animate-in opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '0.1s' }}>
            <StatsCard title="Total Websites" value={stats.totalWebsites} icon={Globe} color="blue" />
          </div>
          <div className="animate-in opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '0.2s' }}>
            <StatsCard title="Operational" value={`${stats.operational}/${stats.totalWebsites}`} icon={Server} color="green" />
          </div>
          <div className="animate-in opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '0.3s' }}>
            <StatsCard title="Average Uptime" value={`${stats.avgUptime.toFixed(2)}%`} icon={TrendingUp} color="green" />
          </div>
          <div className="animate-in opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '0.4s' }}>
            <StatsCard title="Avg Response Time" value={`${stats.avgResponseTime.toFixed(0)}ms`} icon={Clock} color="blue" />
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mb-8">
          <FilterBar 
            websites={websites} 
            selectedWebsiteId={selectedWebsiteId} 
            onWebsiteSelect={setSelectedWebsiteId} 
            dateRange={dateRange} 
            onDateRangeChange={setDateRange} 
          />
        </div>

        {/* Main Content */}
        {selectedWebsite ? (
          <div className="space-y-6">
            <div className="card-static p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-surface-900">{selectedWebsite.name}</h2>
                  <p className="text-surface-500 text-sm mt-1">{selectedWebsite.url}</p>
                </div>
                <button 
                  onClick={() => setSelectedWebsiteId(null)}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  ← Back to all websites
                </button>
              </div>
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-semibold text-surface-900 mb-4">Response Time Trend</h3>
                  <LatencyChart checks={uptimeChecks} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-surface-900 mb-4">Daily Uptime Statistics</h3>
                  <UptimeChart statistics={statistics} />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-xl font-bold text-surface-900 mb-6">Monitored Websites</h2>
            {websites.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {websites.map((website, index) => (
                      <div 
                        key={website.id} 
                        className="animate-in-scale opacity-0" 
                        style={{ 
                          animationFillMode: 'forwards', 
                          animationDelay: `${0.1 + index * 0.1}s` 
                        }}
                      >
                        <WebsiteCard website={website} onClick={() => setSelectedWebsiteId(website.id)} />
                      </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 card-static relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-transparent" />
                    <div className="relative">
                        <div className="w-20 h-20 bg-gradient-to-br from-primary-500/20 to-primary-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4 transform hover:scale-110 transition-transform">
                          <Server className="w-10 h-10 text-primary-400" />
                        </div>
                        <p className="text-surface-200 font-semibold text-lg">No websites are being monitored yet</p>
                        <p className="text-surface-500 text-sm mt-2">Add a website below to get started</p>
                    </div>
                </div>
            )}

            {/* Add Website Form */}
            <div className="mt-8 card-static p-6 sm:p-8 relative overflow-hidden">
              {/* Decorative gradient */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 via-transparent to-success-500/10" />
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary-500/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-success-500/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl shadow-lg shadow-primary-500/25">
                    <Plus className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">Add New Website</h3>
                    <p className="text-sm text-surface-400">Start monitoring a new website</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Globe className="h-5 w-5 text-surface-400 group-focus-within:text-primary-500 transition-colors" />
                    </div>
                    <input 
                      value={newName} 
                      onChange={e => setNewName(e.target.value)} 
                      placeholder="Website Name"
                      className="input pl-10"
                    />
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Activity className="h-5 w-5 text-surface-400 group-focus-within:text-primary-500 transition-colors" />
                    </div>
                    <input 
                      value={newUrl} 
                      onChange={e => setNewUrl(e.target.value)} 
                      placeholder="https://example.com"
                      className="input pl-10"
                    />
                  </div>
                  <button 
                    onClick={handleAddWebsite} 
                    disabled={adding || !newName || !newUrl} 
                    className="btn-primary relative overflow-hidden group"
                  >
                    <span className={`flex items-center justify-center gap-2 ${adding ? 'opacity-0' : ''}`}>
                      <Plus className="w-4 h-4" />
                      Add Website
                    </span>
                    {adding && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Loader2 className="w-5 h-5 text-white animate-spin" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-primary-700 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                  </button>
                </div>
                
                {!newName || !newUrl ? (
                  <p className="text-sm text-surface-500 mt-3 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-surface-500 rounded-full" />
                    Fill in both fields to add a website
                  </p>
                ) : (
                  <p className="text-sm text-success-400 mt-3 flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Ready to add website
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
