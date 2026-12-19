// Entry point, loaded by index.html as an ES module.
// Each feature lives in its own file; this one just starts them in order.
import { initNav } from './nav.js';
import { initSky } from './sky.js';
import { initReina } from './reina.js';
import { initContact } from './contact.js';

initNav();
initSky();
initReina();
initContact();
