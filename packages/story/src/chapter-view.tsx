'use client';

import type { StageProps } from '@stage';
import { Chapter } from './Chapter';
import type { ChapterProps, ChapterView, Story } from './types';

/** Puts a chapter's story, scenes and minigame together. */
export function chapter(site: string, story: Story, load: StageProps['load'], Game: ChapterProps['Game']): ChapterView {
  return function View({ next }) {
    return <Chapter site={site} story={story} load={load} Game={Game} next={next} />;
  };
}
