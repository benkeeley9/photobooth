import { Routes, Route, Navigate } from 'react-router-dom';
import Outside from './screens/Outside.jsx';
import Inside from './screens/Inside.jsx';
import Shoot from './screens/Shoot.jsx';
import Pickup from './screens/Pickup.jsx';
import Final from './screens/Final.jsx';
import Gallery from './screens/Gallery.jsx';
import Help from './screens/Help.jsx';
import Crop from './screens/Crop.jsx';
import Look from './screens/Look.jsx';

// One entry per screen. The flow is: / -> /booth -> /shoot -> /pickup -> /strip/:id
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Outside />} />
      <Route path="/booth" element={<Inside />} />
      <Route path="/shoot" element={<Shoot />} />
      <Route path="/pickup" element={<Pickup />} />
      <Route path="/strip/:id" element={<Final />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/help" element={<Help />} />
      <Route path="/crop" element={<Crop />} />
      <Route path="/look" element={<Look />} />
      {/* any unknown address goes back to the front of the booth */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
