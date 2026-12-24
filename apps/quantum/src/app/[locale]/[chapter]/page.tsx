import { routes } from '../../../site';

export default routes.ChapterPage;
export const dynamicParams = false;
export const generateStaticParams = routes.chapters;
export const generateMetadata = routes.chapterMetadata;
