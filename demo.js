import { mountStudio } from './studio.js';
import { demoCatalog as catalog } from './catalog.js';
import { renderExample, renderScreen } from './previews.js';

const studio = mountStudio(document.getElementById('studio'), {
  catalog, renderExample, renderScreen,
  stylesheets: [new URL('./previews.css', import.meta.url).href],
  initialOpen: true,
  allowExport: true
});
document.getElementById('launch').addEventListener('click', studio.open);
