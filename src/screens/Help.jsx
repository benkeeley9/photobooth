import { useNavigate } from 'react-router-dom';
import DoodleButton from '../components/DoodleButton.jsx';
import { useBooth, setBooth } from '../state/booth.js';

const QA = [
  ['How do I get a strip into Photos?',
   'When your strip prints, tap it: the save menu opens by itself, then press "Save Image". You can also use "share / save to photos" on the strip screen, or press and hold the strip. Websites are not allowed to save to Photos with no tap at all.'],
  ['Where do strips go automatically?',
   'Every strip is saved on this iPad the moment it prints. Find them under Gallery. They stay on this device and are never uploaded.'],
  ['It keeps asking for the camera.',
   'In Safari tap "aA" in the address bar → Website Settings → Camera → Allow. Home-screen apps on iPad may still ask once each time you open them.'],
  ['The camera says "allow camera access".',
   'Open iPad Settings → Safari → Camera and choose Ask or Allow, then come back and tap retry.'],
  ['Can it run full-screen like a real booth?',
   'In Safari tap Share → Add to Home Screen, then open it from the new icon. To lock the iPad to the booth, turn on Settings → Accessibility → Guided Access and triple-click the top button.'],
  ['The "look here" arrow is on the wrong side.',
   'Tap the arrow to move it to the edge where your iPad\'s front camera is.'],
  ['How do I add my own frames?',
   'See FRAMES.md in the project: a 1200×3600 picture with see-through holes, plus a small text file saying where the holes are.'],
];

export default function Help() {
  const navigate = useNavigate();
  const { autoShare, sound } = useBooth();
  return (
    <main className="page h-full overflow-auto" style={{ padding: '3vmin 5vmin 8vmin' }}>
      <div className="flex items-center" style={{ gap: '4vmin', marginBottom: '3vmin' }}>
        <DoodleButton onClick={() => navigate('/')}>← booth</DoodleButton>
        <span className="font-sign font-light" style={{ fontSize: '2em', letterSpacing: '0.12em' }}>HOW IT WORKS</span>
      </div>
      <div style={{ maxWidth: '46em', margin: '0 auto' }}>
        <section className="flex flex-wrap items-center" style={{ gap: '1em', marginBottom: '1.6em' }}>
          <DoodleButton onClick={() => setBooth({ autoShare: !autoShare })}>save menu on strip tap: {autoShare ? 'on' : 'off'}</DoodleButton>
          <DoodleButton onClick={() => setBooth({ sound: !sound })}>sound: {sound ? 'on' : 'off'}</DoodleButton>
        </section>
        {QA.map(([q, a]) => (
          <section key={q} style={{ marginBottom: '1.4em' }}>
            <h2 className="boil-text" style={{ fontSize: '1.35em', fontWeight: 700 }}>{q}</h2>
            <p style={{ fontSize: '0.72em', lineHeight: 1.5, marginTop: '0.3em' }}>{a}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
