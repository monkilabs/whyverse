import { source } from '@story/define';

export const S = {
  led: source('Nobel Prize in Physics 2014', 'https://www.nobelprize.org/prizes/physics/2014/popular-information/'),
  ledpdf: source('Nobel Prize 2014: Blue LEDs', 'https://www.nobelprize.org/uploads/2018/06/popular-physicsprize2014-1.pdf'),
  nano: source('Nanowerk: New light to illuminate the world', 'https://www.nanowerk.com/news2/green/newsid=37644.php'),
  eye: source('Nobel Prize in Physics 2009', 'https://www.nobelprize.org/prizes/physics/2009/popular-information/'),
  phys: source('Phys.org: Masters of light', 'https://phys.org/news/2009-10-masters-nobel-physics-prize.html'),
} as const;
