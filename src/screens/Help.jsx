import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DoodleButton from '../components/DoodleButton.jsx';
import Wobble from '../components/Wobble.jsx';
import { useBooth, setBooth, THEMES } from '../state/booth.js';

const QA = [
  ['How does it work?',
   'Step inside, choose colour or black and white, pick a frame, then pull the lever down. The booth counts down and takes 4 photos, then prints your strip.'],
  ['Are my photos saved?',
   'Yes. Every strip is saved to the booth gallery by itself the moment it prints. Tap the lit-up window on the front of the booth to see them all.'],
  ['How do I get my strip on my phone?',
   'Press "share" on the strip screen. From there you can AirDrop it, text it, or choose "Save Image" to put it in Photos. You can also press and hold the strip and choose "Save to Photos".'],
  ['Can I change the frame?',
   'Yes. Inside the booth, use the arrows next to the sample strip to flip through the frames before you pull the lever. You can also change it afterwards: open any strip from the gallery and use the arrows next to "frame".'],
  ['Colour or black and white?',
   'Flip the switch inside the booth before you pull the lever. Each strip can be different.'],
  ['Where do I look?',
   'At the "look here" arrow: it points at the camera. If it is on the wrong side, tap it to move it.'],
  ['Who can see my photos?',
   'Anyone using this booth can open the gallery. Strips stay on this iPad and are never uploaded anywhere.'],
  ['Can I delete a strip?',
   'Only your own, right after it prints: the strip screen has "delete this strip". Once you leave that screen it stays in the gallery.'],
  ['The camera is not working.',
   'Tap Allow when the iPad asks to use the camera. If you already said no, open Settings → Safari → Camera, choose Allow, then come back and tap retry.'],
  ['What does it cost?',
   'Nothing. 4 pics for $0, as many times as you like.'],
];

// One row of the settings panel: what it is, and a button showing the current choice.
function Setting({ label, value, onClick }) {
  return (
    <div className="flex items-center justify-between" style={{ gap: '1em' }}>
      <span className="boil-text" style={{ fontSize: '1.1em' }}>{label}</span>
      <DoodleButton onClick={onClick} style={{ minWidth: '8em' }}>{value}</DoodleButton>
    </div>
  );
}

export default function Help() {
  const navigate = useNavigate();
  const { sound, theme } = useBooth();
  const [showSettings, setShowSettings] = useState(false); // the gear opens and closes the settings box
  const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  return (
    <main className="page h-full overflow-auto" style={{ padding: '3vmin 5vmin 8vmin' }}>
      <div className="flex items-center" style={{ gap: '4vmin', marginBottom: '3vmin' }}>
        <DoodleButton onClick={() => navigate('/')}>← booth</DoodleButton>
        <span className="font-sign font-light" style={{ fontSize: '2em', letterSpacing: '0.12em', flex: 1 }}>HOW IT WORKS</span>
        <button type="button" onClick={() => setShowSettings((v) => !v)} aria-label="Settings" aria-expanded={showSettings}
          className="relative active:scale-90 transition-transform" style={{ width: '3.4em', height: '3.4em', flex: 'none' }}>
          <Wobble name="ui/gear" style={{ position: 'absolute', inset: 0 }} />
        </button>
      </div>
      <div style={{ maxWidth: '46em', margin: '0 auto' }}>
        {/* settings box: hand-drawn, boils like the rest of the booth */}
        {showSettings && (
          <section className="relative" style={{ padding: '1.4em 1.8em 1.6em', marginBottom: '2.2em' }}>
            <Wobble name="ui/panel" style={{ position: 'absolute', inset: 0 }} />
            <div className="relative flex flex-col" style={{ gap: '0.7em' }}>
              <span className="font-sign font-light" style={{ fontSize: '1.3em', letterSpacing: '0.12em' }}>SETTINGS</span>
              <Setting label="theme" value={theme} onClick={() => setBooth({ theme: nextTheme })} />
              <Setting label="sound effects" value={sound ? 'on' : 'off'} onClick={() => setBooth({ sound: !sound })} />
            </div>
          </section>
        )}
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
