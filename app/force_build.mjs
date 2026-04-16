import { build } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('Starting production build...');
try {
  await build({
    root: __dirname,
    base: './',
    build: {
      outDir: path.join(__dirname, 'dist'),
      emptyOutDir: true,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-libs': ['clsx', 'tailwind-merge', 'class-variance-authority', 'lucide-react'],
          },
        },
      },
    },
    logLevel: 'info',
  });
  console.log('Build complete!');
} catch (e) {
  console.error('Build failed:', e.message);
}
