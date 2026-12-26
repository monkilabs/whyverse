'use client';

import { type RefObject, useId } from 'react';
import { useTranslations } from 'next-intl';

/** What stands over a wide view: a name at each end, a line that says what one sees, and the way back. */
export function WideView({ stop, closer, onClose }: { stop: string; closer: RefObject<HTMLButtonElement | null>; onClose(): void }) {
  const t = useTranslations(`story.stops.${stop}.wide`);
  const back = useTranslations('chapter')('back');
  const says = useId();
  return (
    <div className="wide">
      <p className="wide-ends"><span>{t('near')}</span> <span>{t('far')}</span></p>
      <p className="toy-says" id={says}>{t('says')}</p>
      <button ref={closer} type="button" className="button toy-press" aria-describedby={says} onClick={onClose}>{back}</button>
    </div>
  );
}
