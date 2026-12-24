import { setRequestLocale } from 'next-intl/server';
import { HomePage } from '../../home';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  return <HomePage />;
}
