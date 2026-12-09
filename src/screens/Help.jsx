import { useNavigate } from 'react-router-dom';
import DoodleButton from '../components/DoodleButton.jsx';
import { useBooth, setBooth } from '../state/booth.js';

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
        {QA.map(([q, a]) => (
          <section key={q} style={{ marginBottom: '1.4em' }}>
            <h2 className="boil-text" style={{ fontSize: '1.35em', fontWeight: 700 }}>{q}</h2>
            <p style={{ fontSize: '0.72em', lineHeight: 1.5, marginTop: '0.3em' }}>{a}</p>
          </section>
        ))}
        <section className="flex flex-wrap items-center" style={{ gap: '1em', marginTop: '2.2em' }}>
          <span className="boil-text opacity-70" style={{ width: '100%' }}>booth settings</span>
          <DoodleButton onClick={() => setBooth({ autoShare: !autoShare })}>save menu on strip tap: {autoShare ? 'on' : 'off'}</DoodleButton>
          <DoodleButton onClick={() => setBooth({ sound: !sound })}>sound: {sound ? 'on' : 'off'}</DoodleButton>
        </section>
      </div>
    </main>
  );
}
