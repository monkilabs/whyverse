import { requestConfig } from '@story/request';

export default requestConfig((locale) => import(`./content/${locale}.json`));
