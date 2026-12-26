import { HomePage } from '../../home';
import { routes } from '../../site';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <HomePage stops={await routes.stops(params)} />;
}
