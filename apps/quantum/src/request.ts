import { requestConfig } from '@story/request';

export default requestConfig((locale) => import(`./texts/${locale}.json`));
