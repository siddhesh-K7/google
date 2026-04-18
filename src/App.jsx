import React, { useState, useEffect } from 'react';
import { 
  Film, 
  Clock, 
  Coffee, 
  Utensils, 
  Baby, 
  Accessibility, 
  Activity,
  Calendar,
  MonitorPlay,
  ArrowRight
} from 'lucide-react';
import './index.css';

// Custom Hook to simulate dynamic data
const useDynamicData = (initialValue, variance, intervalMs) => {
  const [value, setValue] = useState(initialValue);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      // Fluctuate the value slightly
      const change = Math.floor(Math.random() * (variance * 2 + 1)) - variance;
      let newValue = value + change;
      
      // Keep within bounds
      if (newValue < 0) newValue = 0;
      if (newValue > initialValue + variance * 3) newValue = initialValue + variance * 3;
      
      setValue(prev => {
        if (prev !== newValue) {
          setIsUpdating(true);
          setTimeout(() => setIsUpdating(false), 1000);
        }
        return newValue;
      });
    }, intervalMs);

    return () => clearInterval(interval);
  }, [initialValue, variance, intervalMs, value]);

  return { value, isUpdating };
};

// Facility Card Component
const FacilityCard = ({ name, icon: Icon, baseWait, variance, updateInterval }) => {
  const { value: waitTime, isUpdating } = useDynamicData(baseWait, variance, updateInterval);
  
  // Determine status based on wait time
  let status = "Optimal";
  let statusClass = "status-optimal";
  let progressColor = "#00ff88";
  
  if (waitTime > 10) {
    status = "Moderate";
    statusClass = "status-moderate";
    progressColor = "#ffbc00";
  }
  if (waitTime > 20) {
    status = "Busy";
    statusClass = "status-busy";
    progressColor = "var(--neon-magenta)";
  }

  const progressPercent = Math.min((waitTime / 30) * 100, 100);

  return (
    <div className="glass-panel facility-card">
      <div className="facility-header">
        <h3 className="facility-name">
          <Icon size={20} color="var(--neon-blue)" /> {name}
        </h3>
        <span className={`facility-status ${statusClass}`}>{status}</span>
      </div>
      
      <div className="wait-time-display">
        <span className={`wait-time-value ${isUpdating ? 'value-update' : ''}`}>
          {waitTime}
        </span>
        <span className="wait-time-unit">mins wait</span>
      </div>

      <div className="progress-bar-bg">
        <div 
          className="progress-bar-fill" 
          style={{ width: `${progressPercent}%`, backgroundColor: progressColor }}
        ></div>
      </div>
    </div>
  );
};

// Movie Card Component
const MovieCard = ({ title, screen, rating, startTime }) => {
  const [countdown, setCountdown] = useState('');
  const [isSoon, setIsSoon] = useState(false);

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const difference = startTime - now;
      
      if (difference < 0) {
        setCountdown("PLAYING NOW");
        setIsSoon(false);
        return;
      }

      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);
      
      setCountdown(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      setIsSoon(minutes < 15);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  // Format start time string
  const timeString = new Date(startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="movie-card">
      <div className="movie-info-primary">
        <div className="movie-poster-placeholder">
          <Film size={24} />
        </div>
        <div>
          <h3 className="movie-title">{title}</h3>
          <div className="movie-meta">
            <span className="meta-item"><MonitorPlay size={14} /> Screen {screen}</span>
            <span className="meta-item">• {rating}</span>
          </div>
        </div>
      </div>
      
      <div className="movie-timing">
        <div className={`countdown ${isSoon ? 'soon' : ''}`}>
          {countdown}
        </div>
        <div className="start-time">Starts {timeString}</div>
      </div>
    </div>
  );
};

function App() {
  // Generate some mock start times based on current time
  const now = new Date().getTime();
  const movies = [
    { id: 1, title: "Dune: Part Two", screen: 1, rating: "PG-13", startTime: now + 5 * 60 * 1000 + 30000 },
    { id: 2, title: "Kung Fu Panda 4", screen: 3, rating: "PG", startTime: now + 18 * 60 * 1000 },
    { id: 3, title: "Ghostbusters: Frozen Empire", screen: 2, rating: "PG-13", startTime: now + 42 * 60 * 1000 },
    { id: 4, title: "Godzilla x Kong", screen: 4, rating: "PG-13", startTime: now + 65 * 60 * 1000 },
  ];

  const openingTime = "09:00 AM";
  const closingTime = "11:30 PM";

  const currentHour = new Date().getHours();
  const isOpen = currentHour >= 9 && currentHour < 23;

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">
          <Film color="var(--neon-magenta)" size={32} />
          <span>MovieSync</span>
        </div>
        <div className="status-badge status-live">
          <div className="dot-pulse"></div>
          LIVE DATA SYNC
        </div>
      </header>

      <main className="dashboard-grid">
        {/* Left Column: Movie Timings */}
        <div className="main-content">
          <h2 className="section-title">
            <Clock size={24} /> 
            Upcoming Showtimes
          </h2>
          <div className="movie-list">
            {movies.map(movie => (
              <MovieCard 
                key={movie.id}
                title={movie.title}
                screen={movie.screen}
                rating={movie.rating}
                startTime={movie.startTime}
              />
            ))}
          </div>
        </div>

        {/* Right Column: Facilities & Info */}
        <aside className="facility-sidebar">
          <div>
            <h2 className="section-title">
              <Activity size={24} />
              Facility Status
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <FacilityCard 
                name="Main Food Court" 
                icon={Utensils} 
                baseWait={12} 
                variance={3} 
                updateInterval={4500} 
              />
              
              <FacilityCard 
                name="Coffee Shop (Level 2)" 
                icon={Coffee} 
                baseWait={5} 
                variance={2} 
                updateInterval={6000} 
              />
              
              <FacilityCard 
                name="Level 1 Washrooms" 
                icon={Accessibility} 
                baseWait={3} 
                variance={1} 
                updateInterval={3000} 
              />
              
              <FacilityCard 
                name="Level 2 Washrooms" 
                icon={Baby} 
                baseWait={8} 
                variance={2} 
                updateInterval={5500} 
              />
            </div>
          </div>

          <div className="glass-panel">
            <h3 className="section-title" style={{ marginBottom: '12px', fontSize: '1.1rem' }}>
              <Calendar size={20} /> Venue Highlights
            </h3>
            
            <div className="venue-status">
              <div>
                <strong>Operating Hours</strong>
                <div style={{ color: 'var(--text-muted)', marginTop: '4px' }}>
                  {openingTime} - {closingTime}
                </div>
              </div>
              <div className={isOpen ? 'venue-open' : 'venue-closed'}>
                {isOpen ? '● OPEN NOW' : '● CLOSED'}
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default App;
