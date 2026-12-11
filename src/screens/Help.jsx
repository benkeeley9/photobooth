import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DoodleButton from '../components/DoodleButton.jsx';
import Wobble from '../components/Wobble.jsx';
import ColorWord from '../components/ColorWord.jsx';
import { useBooth, setBooth, THEMES } from '../state/booth.js';

const QA = [
  ['How does it work?',
   <>Step inside, choose <ColorWord /> or black and white, pick a frame, then pull the lever down. The booth counts down and takes 4 photos, then prints your strip.</>],
  ['Are my photos saved?',
   <>Yes. Every strip is saved to the booth gallery by itself the moment it prints. Tap the lit-up window on the front of the booth to see them all.<br />Every strip is also saved to the cloud for safekeeping and memories!</>],
  ['How do I get my strip on my phone?',
   'Press "send me this!" on the strip screen. From there you can AirDrop it, text it, or choose "Save Image" to put it in Photos. You can also press and hold the strip and choose "Save to Photos".'],
  ['Can I change the frame?',
   'Yes. Inside the booth, use the arrows next to the sample strip to flip through the frames before you pull the lever. You can also change it afterwards: open any strip from the gallery and use the arrows next to "frame".'],
  [<><ColorWord word="Color" /> or black and white?</>,
   'Flip the switch inside the booth before you pull the lever. Each strip can be different.'],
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
  const { sound, theme, crop, look } = useBooth();
  // the settings box starts open when coming back from the camera crop screen
  const [showSettings, setShowSettings] = useState(() => new URLSearchParams(location.search).has('settings')); // the gear opens and closes the settings box
  const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  return (
    <main className="page h-full overflow-auto" style={{ padding: '3vmin 5vmin 8vmin' }}>
      {/* three columns, the outer two equal, so the title sits in the true middle */}
      <div className="items-center" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', gap: '4vmin', marginBottom: '3vmin' }}>
        <DoodleButton onClick={() => navigate('/')} style={{ justifySelf: 'start' }}>← booth</DoodleButton>
        <span className="font-sign font-light text-center" style={{ fontSize: 'min(2em, 4.4vw)', whiteSpace: 'nowrap', letterSpacing: '0.12em', paddingLeft: '0.12em' /* balances the space letter-spacing adds after the last letter */ }}>HOW IT WORKS</span>
        <button type="button" onClick={() => setShowSettings((v) => !v)} aria-label="Settings" aria-expanded={showSettings}
          className="relative active:scale-90 transition-transform" style={{ width: '3.4em', height: '3.4em', justifySelf: 'end' }}>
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
              <Setting label="camera crop" value={crop ? 'zoomed in' : 'whole picture'} onClick={() => navigate('/crop')} />
              <Setting label="photo look" value="adjust" onClick={() => navigate('/look')} />
              <Setting label="film grain" value={look.grain ? 'on' : 'off'} onClick={() => setBooth({ look: { ...look, grain: !look.grain } })} />
            </div>
          </section>
        )}
        {QA.map(([q, a], i) => (
          <section key={i} style={{ marginBottom: '1.4em' }}>
            <h2 className="boil-text" style={{ fontSize: '1.35em', fontWeight: 700 }}>{q}</h2>
            <p style={{ fontSize: '0.92em', lineHeight: 1.3, marginTop: '0.3em' }}>{a}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
