import '../fonts';
import '../globals.css';
import { routes } from '../../site';

export { viewport } from '@story/site';
export default routes.Layout;
export const dynamicParams = false;
export const generateStaticParams = routes.languages;
export const generateMetadata = routes.homeMetadata;
