import type { ReactNode } from 'react';

interface WideDoorProps {
  /** A line above the title: where this leads. */
  over: string;
  /** The link, with the title as its text. */
  children: ReactNode;
  text?: string | undefined;
  picture?: string | undefined;
}

/** A door as wide as the page, for the one place to go on to. */
export function WideDoor({ over, children, text, picture }: WideDoorProps) {
  return (
    <div className="door door-wide">
      {picture && <img src={picture} alt="" loading="lazy" width={1200} height={800} />}
      <div className="door-words">
        <p className="door-over">{over}</p>
        <p className="door-title">{children}</p>
        {text && <p>{text}</p>}
      </div>
    </div>
  );
}
