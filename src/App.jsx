import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { initMusic } from './lib/music.js';
import Outside from './screens/Outside.jsx';
import Inside from './screens/Inside.jsx';
import Shoot from './screens/Shoot.jsx';
import Pickup from './screens/Pickup.jsx';
import Final from './screens/Final.jsx';
import Gallery from './screens/Gallery.jsx';
import Help from './screens/Help.jsx';

// One entry per screen. The flow is: / -> /booth -> /shoot -> /pickup -> /strip/:id
let musicStarted = false;

export default function App() {
  // Set up the background music once, when the app first appears.
  useEffect(() => { if (!musicStarted) { musicStarted = true; initMusic(); } }, []);
  return (
    <Routes>
      <Route path="/" element={<Outside />} />
      <Route path="/booth" element={<Inside />} />
      <Route path="/shoot" element={<Shoot />} />
      <Route path="/pickup" element={<Pickup />} />
      <Route path="/strip/:id" element={<Final />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/help" element={<Help />} />
      {/* any unknown address goes back to the front of the booth */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
