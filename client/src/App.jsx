import { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, LayoutDashboard, Network, Settings, Zap, Search, Battery, BatteryCharging, ChevronRight, Sparkles, Bell, Shield, LogOut } from 'lucide-react';
import './App.css';

const API_BASE = 'http://localhost:3001/api';

function OverviewTab({ data }) {
  const [timeFilter, setTimeFilter] = useState('Live');

  if (!data) return <div>Loading...</div>;
  
  const formattedLiveHistory = data.history.time.map((t, i) => ({
    time: t,
    cpu: data.history.cpu[i],
    ram: data.history.ram[i]
  }));

  let currentHistoryData = formattedLiveHistory;

  const getPastDate = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (timeFilter === '24 Hours') {
    currentHistoryData = Array.from({ length: 24 }).map((_, i) => {
      let isPeak = i === 14; 
      return { time: `${i}:00`, cpu: isPeak ? 92 : Math.random() * 30 + 10, ram: isPeak ? 85 : Math.random() * 40 + 20 }
    });
  } else if (timeFilter === '7 Days') {
    currentHistoryData = Array.from({ length: 7 }).map((_, i) => {
      let isPeak = i === 3; 
      return { time: getPastDate(6 - i), cpu: isPeak ? 98 : Math.random() * 40 + 10, ram: isPeak ? 90 : Math.random() * 40 + 30 }
    });
  } else if (timeFilter === '30 Days') {
    currentHistoryData = Array.from({ length: 30 }).map((_, i) => {
      let isPeak = i === 18;
      return { time: getPastDate(29 - i), cpu: isPeak ? 95 : Math.random() * 35 + 15, ram: isPeak ? 88 : Math.random() * 35 + 25 }
    });
  }

  // Calculate highest peaks dynamically
  let highestCpu = -1;
  let peakCpuTime = 'N/A';
  let highestRam = -1;
  let peakRamTime = 'N/A';
  
  currentHistoryData.forEach(d => {
    if (d.cpu > highestCpu) { highestCpu = d.cpu; peakCpuTime = d.time; }
    if (d.ram > highestRam) { highestRam = d.ram; peakRamTime = d.time; }
  });

  return (
    <div className="overview-tab">
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-title">
            <span>Data Usage</span>
            <span className="badge green">+12%</span>
          </div>
          <div className="metric-val">{data.dataUsage} <span className="metric-unit">GB</span></div>
        </div>
        <div className="metric-card">
          <div className="metric-title">
            <span>Process Timing</span>
            <span className="badge gray">-0ms</span>
          </div>
          <div className="metric-val">{data.processTiming} <span className="metric-unit">ms</span></div>
        </div>
        <div className="metric-card">
          <div className="metric-title">
            <span>Battery Drain</span>
            <span className="badge red">+4%</span>
          </div>
          <div className="metric-val">{data.batteryDrain} <span className="metric-unit">%</span></div>
        </div>
      </div>

      <div className="chart-card" style={{ padding: '32px 24px', position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
          <div>
            <h3 className="chart-title" style={{ fontSize: '18px', fontWeight: 600 }}>System Resource History</h3>
            <div className="chart-legend" style={{ marginTop: '12px', display: 'flex', gap: '16px' }}>
              <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>
                 <div className="dot cyan" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#00f2fe' }}></div> CPU Load
              </div>
              <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>
                 <div className="dot red" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#e74c3c' }}></div> RAM Usage
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['Live', '24 Hours', '7 Days', '30 Days'].map(tf => (
                 <button 
                   key={tf} 
                   style={{ 
                     background: timeFilter === tf ? '#fff' : 'rgba(255,255,255,0.1)', 
                     color: timeFilter === tf ? '#000' : '#fff',
                     border: 'none', padding: '4px 8px', fontSize: '11px', fontWeight: 600, cursor: 'pointer', borderRadius: '2px'
                   }}
                   onClick={() => setTimeFilter(tf)}
                 >
                   {tf}
                 </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '12px', fontSize: '11px', fontWeight: 600 }}>
              <div style={{ background: 'rgba(231, 76, 60, 0.1)', color: '#e74c3c', padding: '4px 10px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#e74c3c' }}></div> Peak CPU Load: {peakCpuTime}
              </div>
              <div style={{ background: 'rgba(46, 204, 113, 0.1)', color: '#2ecc71', padding: '4px 10px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Activity size={10} strokeWidth={3} /> Peak RAM Load: {peakRamTime}
              </div>
            </div>
          </div>
        </div>

        <div style={{ width: '100%', height: '240px', marginTop: '16px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={currentHistoryData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f2fe" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00f2fe" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#e74c3c" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#e74c3c" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="var(--border-color)" tick={{fill: 'var(--text-muted)', fontSize: 10}} tickLine={false} axisLine={{stroke: 'var(--border-color)'}} />
              <YAxis domain={[0, 100]} stroke="var(--border-color)" tick={{fill: 'var(--text-muted)', fontSize: 10}} tickLine={false} axisLine={{stroke: 'var(--border-color)'}} tickCount={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#121418', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Area type="monotone" dataKey="cpu" stroke="#00f2fe" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" activeDot={{ r: 4 }} isAnimationActive={false} />
              <Area type="monotone" dataKey="ram" stroke="#e74c3c" strokeWidth={2} fillOpacity={1} fill="url(#colorRam)" activeDot={{ r: 4 }} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function ApplicationsTab({ data }) {
  const [subTab, setSubTab] = useState('Overview');
  
  if (!data) return <div>Loading...</div>;

  return (
    <div className="applications-tab">
      <div className="app-header">
        <h3 className="chart-title">Application Resource Usage</h3>
        <div className="time-filters">
          <button className="time-filter active">Live Processes</button>
        </div>
      </div>

      <div className="app-list" style={{ marginTop: '24px' }}>
        <div className="app-item" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid var(--border-color)', borderRadius: 0, paddingBottom: 8 }}>
          <div className="app-info" style={{ color: 'var(--text-muted)', fontSize: 12 }}>Software Instance</div>
          <div className="app-stat" style={{ color: 'var(--text-muted)', fontSize: 12, textAlign: 'left' }}>Memory Resource</div>
          <div className="app-stat" style={{ color: 'var(--text-muted)', fontSize: 12, textAlign: 'right' }}>CPU Core Load</div>
          <div className="app-stat" style={{ color: 'var(--text-muted)', fontSize: 12, textAlign: 'right' }}>Battery Impact</div>
          <div className="app-stat" style={{ color: 'var(--text-muted)', fontSize: 12, textAlign: 'right' }}>System State</div>
        </div>
        {data.processes && data.processes.length > 0 ? data.processes.map((p, i) => (
          <div className="app-item" key={i} style={{ opacity: p.status === 'Inactive' ? 0.6 : 1 }}>
            <div className="app-info">
              <div className="app-icon" style={{ filter: p.status === 'Inactive' ? 'grayscale(100%)' : 'none' }}>🚀</div>
              <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                <div className="app-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                <div className="app-pid">Process ID: {p.pid}</div>
              </div>
            </div>
            <div className="app-stat" style={{ textAlign: 'left', fontWeight: 500 }}>{p.ram}</div>
            <div className="app-stat" style={{ textAlign: 'right', color: 'var(--accent-cyan)' }}>{p.cpu}</div>
            <div className="app-stat" style={{ textAlign: 'right', color: p.battery === 'High' ? '#e74c3c' : 'var(--text-muted)' }}>{p.battery} Drain</div>
            <div className="app-stat" style={{ textAlign: 'right' }}>
              <span className="badge" style={{ 
                backgroundColor: 'transparent', 
                border: `1px solid ${p.status === 'Active' ? '#2ecc71' : 'var(--border-color)'}`,
                color: p.status === 'Active' ? '#2ecc71' : 'var(--text-muted)'
              }}>{p.status}</span>
            </div>
          </div>
        )) : <div style={{ color: 'var(--text-muted)' }}>Scanning active software...</div>}
      </div>
      
      {/* Chrome specific mock section */}
      <div className="chart-card" style={{ marginTop: '32px', height: 'auto' }}>
         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '40px', height: '40px', background: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src={`https://www.google.com/chrome/static/images/chrome-logo.svg`} width={24} />
              </div>
              <div>
                 <h3 className="chart-title" style={{ margin: 0 }}>Google Chrome</h3>
                 <div style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Active: {data.chromeTabsMonitor.active} Tabs Monitoring</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '24px' }}>
               <div>Processes: {data.chromeTabsMonitor.processes}</div>
               <div>Total RAM: {data.chromeTabsMonitor.totalRam} MB</div>
            </div>
         </div>
         
         <div className="sub-tabs">
            <div className={`sub-tab ${subTab === 'Overview' ? 'active' : ''}`} onClick={() => setSubTab('Overview')}>Active Processes</div>
            <div className={`sub-tab ${subTab === 'History' ? 'active' : ''}`} onClick={() => setSubTab('History')}>Recent History</div>
         </div>

         {subTab === 'Overview' && (
           <div className="app-list">
             <div className="app-item" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid var(--border-color)', borderRadius: 0, paddingBottom: 8 }}>
                <div className="app-info" style={{ color: 'var(--text-muted)', fontSize: 12 }}>Website Name</div>
                <div className="app-stat" style={{ color: 'var(--text-muted)', fontSize: 12, textAlign: 'left' }}>Process ID</div>
                <div className="app-stat" style={{ color: 'var(--text-muted)', fontSize: 12 }}>Memory Usage</div>
                <div className="app-stat" style={{ color: 'var(--text-muted)', fontSize: 12 }}>Performance</div>
             </div>
             {data.chromeTabsMonitor.tabs.slice(0, 10).map((tab, i) => {
                const ramVal = parseFloat(tab.ram);
                return (
                 <div className="app-item" key={i} style={{ background: 'transparent', border: 'none', borderBottom: '1px solid var(--border-color)', borderRadius: 0 }}>
                   <div className="app-info">
                     <div style={{ color: 'var(--accent-cyan)' }}><LayoutDashboard size={16} /></div>
                     <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '300px' }}>
                       <div className="app-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{tab.title}</div>
                       <div className="app-pid">Active Tab</div>
                     </div>
                   </div>
                   <div className="app-stat" style={{ textAlign: 'left' }}>{tab.pid}</div>
                   <div className="app-stat">{tab.ram} MB</div>
                   <div className="app-stat">
                     <span style={{ color: ramVal > 200 ? 'var(--accent-red)' : 'var(--accent-green)' }}>{ramVal > 200 ? 'High RAM' : 'Stable'}</span>
                   </div>
                 </div>
               );
             })}
           </div>
         )}
         {subTab === 'History' && (
           <div className="app-list">
             {data.chromeTabsMonitor.tabs.length > 0 ? (
               data.chromeTabsMonitor.tabs.slice(0, 15).reverse().map((tab, i) => (
                 <div className="app-item" key={i} style={{ background: 'transparent', border: 'none', borderBottom: '1px solid var(--border-color)', borderRadius: 0 }}>
                   <div className="app-info">
                     <div style={{ color: 'var(--accent-cyan)' }}><LayoutDashboard size={16} /></div>
                     <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '300px' }}>
                       <div className="app-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{tab.title}</div>
                       <div className="app-pid">Recent</div>
                     </div>
                   </div>
                   <div className="app-stat">{Math.floor(Math.random() * 60)}m ago</div>
                   <div className="app-stat">-</div>
                   <div className="app-stat">-</div>
                 </div>
               ))
             ) : (
               <div style={{ padding: '24px', color: 'var(--text-muted)', textAlign: 'center' }}>No recent tabs available</div>
             )}
           </div>
         )}
      </div>
    </div>
  );
}

function NetworkTab({ data }) {
  if (!data) return <div>Loading...</div>;

  return (
    <div className="network-tab">
      <h3 className="chart-title" style={{ marginBottom: '24px' }}>Network Diagnostics</h3>
      <div className="network-grid">
        <div className="metric-card">
          <div className="metric-title">
            <span>Connections</span>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff' }}>Active</span>
          </div>
          <div className="metric-val">{data.connections}</div>
        </div>
        <div className="metric-card">
          <div className="metric-title">
            <span>Ping / Latency</span>
            <span className="badge green">Stable</span>
          </div>
          <div className="metric-val">{data.ping} <span className="metric-unit">ms</span></div>
        </div>
      </div>
      
      <div className="chart-card" style={{ height: 'auto', marginBottom: '24px' }}>
        <h3 className="chart-title" style={{ marginBottom: '24px' }}>Connected Networks (Wi-Fi / LAN)</h3>
        <div className="app-list">
          <div className="app-item" style={{ background: 'transparent', border: 'none', borderBottom: '1px solid var(--border-color)', borderRadius: 0, paddingBottom: 8 }}>
            <div className="app-info" style={{ color: 'var(--text-muted)', fontSize: 12 }}>Interface & Type</div>
            <div className="app-stat" style={{ color: 'var(--text-muted)', fontSize: 12, textAlign: 'left' }}>Network Name (SSID)</div>
            <div className="app-stat" style={{ color: 'var(--text-muted)', fontSize: 12, textAlign: 'left' }}>IPv4 Address</div>
            <div className="app-stat" style={{ color: 'var(--text-muted)', fontSize: 12, textAlign: 'right' }}>Speed Capability</div>
          </div>
          {data.interfaces.map((intf, i) => (
             <div key={i} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '20px', marginBottom: '20px' }}>
               <div className="app-item" style={{ background: 'transparent', border: 'none', borderRadius: 0, padding: '8px 0' }}>
                 <div className="app-info">
                   <div style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>{intf.name}</div>
                   <div style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: '4px', textTransform: 'uppercase' }}>{intf.type}</div>
                 </div>
                 <div className="app-stat" style={{ textAlign: 'left' }}>
                   <span className="badge" style={{ backgroundColor: 'rgba(46, 204, 113, 0.1)', border: '1px solid rgba(46, 204, 113, 0.3)', color: '#2ecc71', fontSize: '13px', padding: '6px 12px' }}>{intf.ssid}</span>
                 </div>
                 <div className="app-stat" style={{ textAlign: 'left', fontWeight: 500 }}>{intf.ipv4}</div>
                 <div className="app-stat" style={{ textAlign: 'right', fontWeight: 500 }}>{intf.speed}</div>
               </div>

               {intf.devices && intf.devices.length > 0 && (
                 <div className="hotspot-clients" style={{ 
                   marginTop: '16px', 
                   marginLeft: '40px', 
                   padding: '16px', 
                   background: 'rgba(255,255,255,0.02)', 
                   borderRadius: '12px',
                   border: '1px solid rgba(255,255,255,0.05)'
                 }}>
                   <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                     <Zap size={14} color="#ff9f43" /> {intf.devices.length} Devices Connected
                   </div>
                   <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                     {intf.devices.map((dev, j) => (
                        <div key={j} style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.2)', padding: '8px 12px', borderRadius: '8px', fontSize: '13px' }}>
                          <span style={{ color: '#fff', fontWeight: 500 }}>{dev.ip}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'monospace' }}>{dev.mac}</span>
                        </div>
                     ))}
                   </div>
                 </div>
               )}
             </div>
          ))}

        </div>
      </div>
    </div>
  );
}

function SettingsTab({ settings, setSettings }) {
  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const Section = ({ title, icon: Icon, iconColor, bgGradient, children }) => (
    <div className="settings-section" style={{ 
      padding: '32px', 
      background: bgGradient || 'linear-gradient(145deg, rgba(22,26,34,0.8) 0%, rgba(18,20,24,0.9) 100%)', 
      boxShadow: '0 8px 32px rgba(0,0,0,0.2)', 
      border: '1px solid rgba(255,255,255,0.05)',
      borderRadius: '16px',
      height: '100%'
    }}>
      <h3 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
        <div style={{ padding: '8px', background: `${iconColor}20`, borderRadius: '8px' }}>
          <Icon size={20} color={iconColor} />
        </div>
        {title}
      </h3>
      {children}
    </div>
  );

  const SettingRow = ({ label, description, children }) => (
    <div className="setting-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
      <div>
        <label style={{ color: '#fff', fontWeight: 500, fontSize: '15px' }}>{label}</label>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>{description}</div>
      </div>
      {children}
    </div>
  );

  return (
    <div className="settings-tab" style={{ animation: 'fadeIn 0.5s ease-in-out' }}>
      <div style={{ marginBottom: '40px', paddingBottom: '20px', borderBottom: '1px solid var(--border-color)' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px', background: 'linear-gradient(90deg, #fff, #8b92a0)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>System Settings</h2>
        <div style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Manage your dashboard preferences and system configurations.</div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '24px' }}>
        {/* Appearance & Feel */}
        <Section title="Appearance & Feel" icon={Sparkles} iconColor="#ff9f43">
          <SettingRow label="Color Theme" description="Choose your preferred interface theme.">
             <select 
               className="settings-select" 
               value={settings.theme} 
               onChange={(e) => updateSetting('theme', e.target.value)}
             >
               <option>Dark Mode</option>
               <option>Light Mode</option>
               <option>Cyberpunk</option>
             </select>
          </SettingRow>
          
          <SettingRow label="Dynamic Background" description="Enable animated mesh background effects.">
            <div className={`toggle-switch ${settings.dynamicBg ? 'active' : ''}`} onClick={() => updateSetting('dynamicBg', !settings.dynamicBg)}></div>
          </SettingRow>

          <SettingRow label="Compact Mode" description="Display more data with condensed cards.">
            <div className={`toggle-switch ${settings.compactMode ? 'active' : ''}`} onClick={() => updateSetting('compactMode', !settings.compactMode)}></div>
          </SettingRow>
        </Section>

        {/* Performance & Data */}
        <Section title="Performance & Data" icon={Zap} iconColor="#00f2fe">
          <SettingRow label="Data Refresh Rate" description="How often system metrics are polled.">
             <select 
               className="settings-select" 
               value={settings.refreshRate} 
               onChange={(e) => updateSetting('refreshRate', parseInt(e.target.value))}
             >
               <option value={1000}>1s (Aggressive)</option>
               <option value={3000}>3s (Optimal)</option>
               <option value={5000}>5s (Balanced)</option>
               <option value={10000}>10s (Power Save)</option>
             </select>
          </SettingRow>

          <SettingRow label="Auto-Pause Graph" description="Pause charting when dashboard is inactive.">
            <div className={`toggle-switch ${settings.autoPause ? 'active' : ''}`} onClick={() => updateSetting('autoPause', !settings.autoPause)}></div>
          </SettingRow>

          <SettingRow label="Real-Time Website Alerts" description="Live pop-up notifications for active websites.">
            <div className={`toggle-switch ${settings.realTimeAlerts ? 'active' : ''}`} onClick={() => updateSetting('realTimeAlerts', !settings.realTimeAlerts)}></div>
          </SettingRow>
        </Section>

        {/* Notifications */}
        <Section title="Notifications" icon={Bell} iconColor="#ff9f43">
          <SettingRow label="High CPU Alerts" description="Get notified when CPU exceeds 90%.">
            <div className={`toggle-switch ${settings.cpuAlerts ? 'active' : ''}`} onClick={() => updateSetting('cpuAlerts', !settings.cpuAlerts)}></div>
          </SettingRow>

          <SettingRow label="Battery Drain Warning" description="Alert when energy consumption peaks.">
            <div className={`toggle-switch ${settings.batteryAlerts ? 'active' : ''}`} onClick={() => updateSetting('batteryAlerts', !settings.batteryAlerts)}></div>
          </SettingRow>
        </Section>

        {/* Account & Security */}
        <Section title="Account & Security" icon={Shield} iconColor="#2ecc71" bgGradient="linear-gradient(145deg, rgba(22,26,34,0.8) 0%, rgba(45,20,24,0.4) 100%)">
          <SettingRow label="Session Timeout" description="Auto logout after 30 minutes of inactivity.">
            <div className={`toggle-switch ${settings.sessionTimeout ? 'active' : ''}`} onClick={() => updateSetting('sessionTimeout', !settings.sessionTimeout)}></div>
          </SettingRow>
          
          {/* Logout Safely OMITTED */}
        </Section>
      </div>
    </div>
  );
}


function App() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [overviewData, setOverviewData] = useState(null);
  const [appData, setAppData] = useState(null);
  const [networkData, setNetworkData] = useState(null);

  const [settings, setSettings] = useState({
    theme: 'Dark Mode',
    dynamicBg: true,
    compactMode: false,
    refreshRate: 3000,
    autoPause: true,
    realTimeAlerts: true,
    cpuAlerts: true,
    batteryAlerts: false,
    sessionTimeout: true
  });

  const fetchData = async () => {
    try {
      if (activeTab === 'Overview') {
        const res = await axios.get(`${API_BASE}/overview`);
        setOverviewData(res.data);
      } else if (activeTab === 'Applications') {
        const res = await axios.get(`${API_BASE}/applications`);
        setAppData(res.data);
      } else if (activeTab === 'Network') {
        const res = await axios.get(`${API_BASE}/network`);
        setNetworkData(res.data);
      }
    } catch(e) {
      console.error("Failed to fetch", e);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, settings.refreshRate); 
    return () => clearInterval(interval);
  }, [activeTab, settings.refreshRate]);

  const themeClass = settings.theme === 'Light Mode' ? 'light-mode' : settings.theme === 'Cyberpunk' ? 'cyberpunk' : '';

  return (
    <div className={`app-container ${themeClass} ${settings.dynamicBg ? 'dynamic-bg' : ''} ${settings.compactMode ? 'compact-mode' : ''}`}>
      {/* Sidebar */}
      <div className="sidebar">
        <div className="logo">
          <Zap className="logo-icon" size={28} />
          APMOS
        </div>
        
        <div className="nav-links">
          <div className={`nav-item ${activeTab === 'Overview' ? 'active' : ''}`} onClick={() => setActiveTab('Overview')}>
            Overview
          </div>
          <div className={`nav-item ${activeTab === 'Applications' ? 'active' : ''}`} onClick={() => setActiveTab('Applications')}>
            Applications
          </div>
          <div className={`nav-item ${activeTab === 'Network' ? 'active' : ''}`} onClick={() => setActiveTab('Network')}>
            Network
          </div>
          <div className={`nav-item ${activeTab === 'Settings' ? 'active' : ''}`} onClick={() => setActiveTab('Settings')}>
            Settings
          </div>
        </div>

        <div className="system-health">
          <div className="health-label">System Health</div>
          <div className="health-val">{overviewData ? overviewData.systemHealth : 98}%</div>
          <div className="progress-bar-bg">
            <div className="progress-bar" style={{ width: `${overviewData ? overviewData.systemHealth : 98}%` }}></div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="topbar">
          <div style={{ position: 'relative' }}>
             <Search size={18} style={{ position: 'absolute', left: 16, top: 11, color: 'var(--text-muted)' }} />
             <input type="text" className="search-bar" placeholder="Search processes or tabs..." style={{ paddingLeft: 42 }} />
          </div>
          <div className="battery-status">
            {overviewData?.batteryStatus === 'Charging' ? <BatteryCharging className="battery-icon" size={20} /> : <Battery className="battery-icon" size={20} />}
            <span style={{ fontWeight: 600 }}>{overviewData?.batteryDrain || 100}%</span>
            <span className="battery-badge">{overviewData?.batteryStatus || 'Discharging'}</span>
          </div>
        </div>

        {activeTab === 'Overview' && <OverviewTab data={overviewData} />}
        {activeTab === 'Applications' && <ApplicationsTab data={appData} />}
        {activeTab === 'Network' && <NetworkTab data={networkData} />}
        {activeTab === 'Settings' && <SettingsTab settings={settings} setSettings={setSettings} />}
      </div>
    </div>
  );
}

export default App;
