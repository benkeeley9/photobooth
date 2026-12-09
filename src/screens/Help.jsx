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
   'Tap your strip when it prints, or press "share" on the strip screen. From there you can AirDrop it, text it, or choose "Save Image".'],
  ['Can I change the frame?',
   'Yes. Inside the booth, use the arrows next to the sample strip to flip through the frames before you pull the lever.'],
  ['Colour or black and white?',
   'Flip the switch inside the booth before you pull the lever. Each strip can be different.'],
  ['Where do I look?',
   'At the "look here" arrow: it points at the camera. If it is on the wrong side, tap it to move it.'],
  ['Who can see my photos?',
   'Anyone using this booth can open the gallery. Strips stay on this iPad and are never uploaded anywhere.'],
  ['Can I delete a strip?',
   'Yes. Open it from the gallery and tap "delete this strip".'],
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
  const { autoShare, sound, music, theme } = useBooth();
  const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  const onOff = (v) => (v ? 'on' : 'off');
  return (
    <main className="page h-full overflow-auto" style={{ padding: '3vmin 5vmin 8vmin' }}>
      <div className="flex items-center" style={{ gap: '4vmin', marginBottom: '3vmin' }}>
        <DoodleButton onClick={() => navigate('/')}>← booth</DoodleButton>
        <span className="font-sign font-light" style={{ fontSize: '2em', letterSpacing: '0.12em' }}>HELP &amp; SETTINGS</span>
      </div>
      <div style={{ maxWidth: '46em', margin: '0 auto' }}>
        {/* settings panel: a hand-drawn box that boils like the rest of the booth */}
        <section className="relative" style={{ padding: '1.4em 1.8em 1.6em', marginBottom: '2.2em' }}>
          <Wobble name="ui/panel" style={{ position: 'absolute', inset: 0 }} />
          <div className="relative flex flex-col" style={{ gap: '0.7em' }}>
            <span className="font-sign font-light" style={{ fontSize: '1.3em', letterSpacing: '0.12em' }}>SETTINGS</span>
            <Setting label="theme" value={theme} onClick={() => setBooth({ theme: nextTheme })} />
            <Setting label="sound effects" value={onOff(sound)} onClick={() => setBooth({ sound: !sound })} />
            <Setting label="christmas music" value={theme === 'christmas' ? onOff(music) : 'off (plain theme)'} onClick={() => setBooth({ music: !music })} />
            <Setting label="save menu when you tap a strip" value={onOff(autoShare)} onClick={() => setBooth({ autoShare: !autoShare })} />
          </div>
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
