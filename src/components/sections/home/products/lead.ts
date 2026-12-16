// The first sentence of a content line, for tiles that carry one line only (UI v2: kicker, title,
// one line). Content lines often add a second clause after '. ' or '; ' (team, stack, outcome) that
// belongs to the detail page. A bracket left at the very end ('… goormthon UNIV (4th cohort)') goes
// too: brackets read like footnotes in large type (U5). The words themselves stay the content's.
//
//   lead('평면도 이미지를 … 보여 주는 서비스. MAGNO BIM의 앞 단계.')  → '평면도 이미지를 … 보여 주는 서비스.'
//   lead('Runs a floor-plan image … web 3D model; the step before MAGNO BIM.')  → 'Runs a floor-plan image … web 3D model.'

export function lead(text: string): string {
  const s = text.trim();
  // the first sentence end ('. ' before more text) or clause break ('; '), whichever comes first
  const stop = s.search(/(?<=\S)(?:\.\s|;\s)/);
  let head = stop === -1 ? s : s.slice(0, stop + 1);
  head = head.replace(/[.;]$/, '').trim();
  // a trailing bracket: '… UNIV (4th cohort)' → '… UNIV'
  head = head.replace(/\s*[(（][^()（）]*[)）]$/, '').trim();
  return `${head}.`;
}
