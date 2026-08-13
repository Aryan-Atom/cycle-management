import React from 'react';
import { createRoot } from 'react-dom/client';
import './erm-v2/styles/index.js';
import './design-system/eds.js';
import './design-system/icons.js';
import './design-system/popover-positioner.js';
import './design-system/datepicker-kbd.js';
import ErmV2App from './erm-v2/ermV2App.js';

document.documentElement.lang = 'en';

const rootEl = document.getElementById('root') || document.getElementById('app');
if (rootEl) {
  createRoot(rootEl).render(<ErmV2App />);
}
