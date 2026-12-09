import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

// `npm run dev`       -> plain http://localhost:5173 for working on this PC.
// `npm run dev:ipad`  -> HTTPS on your home Wi-Fi with a self-signed certificate. The iPad
//                        camera only works over HTTPS, so open https://<your-pc-ip>:5173 there.
//                        (Safari warns once: "Show Details" -> "visit this website".)
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === 'ipad' ? [basicSsl()] : [])],
}));
