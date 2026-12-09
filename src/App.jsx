import { Routes, Route, Navigate } from 'react-router-dom';
import Outside from './screens/Outside.jsx';
import Inside from './screens/Inside.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Outside />} />
      <Route path="/booth" element={<Inside />} />
      {/* any unknown address goes back to the front of the booth */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
