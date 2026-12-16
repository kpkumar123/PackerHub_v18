// One combined sitemap: every page in a single file. See allUrls() in src/lib/sitemaps.js.
import { allUrls, urlsetXml, xml } from '../lib/sitemaps.js';
export const GET = () => xml(urlsetXml(allUrls()));
