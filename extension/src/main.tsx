import '@fontsource/outfit/500.css';
import '@fontsource/outfit/600.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/600.css';
import '../../src/styles/tokens.css';
import '../../src/styles/motion.css';
import './extension.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { setStorageAdapter } from '../../src/storage/adapter';
import { chromeStorageAdapter } from '../../src/storage/chromeAdapter';
import { ExtensionApp } from './ExtensionApp';

setStorageAdapter(chromeStorageAdapter);

const container = document.getElementById('root');
if (container) {
  createRoot(container).render(
    <StrictMode>
      <ExtensionApp />
    </StrictMode>,
  );
}
