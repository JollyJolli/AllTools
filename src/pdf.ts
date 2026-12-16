import { PDFDocument, degrees } from 'pdf-lib';

export function pageSelection(text: string, count: number): number[] {
  if (!text.trim()) return Array.from({ length: count }, (_, i) => i);
  const pages: number[] = [];
  for (const part of text.split(',')) {
    const match = part.trim().match(/^(\d+)(?:-(\d+))?$/);
    if (!match) throw Error('Use page numbers or ranges, for example 1,3-5.');
    const first = Number(match[1]),
      last = Number(match[2] || match[1]);
    if (first < 1 || last < first || last > count)
      throw Error('Page range is outside the document.');
    for (let n = first; n <= last; n++) pages.push(n - 1);
    if (pages.length > count * 2) throw Error('Too many repeated pages.');
  }
  return pages;
}
export type PdfOperation = 'merge' | 'split' | 'rotate' | 'reorder' | 'extract';
export async function editPdf(
  inputs: Uint8Array[],
  operation: PdfOperation,
  selection = '',
  angle = 90,
  signal?: AbortSignal,
  splitGroups = false,
) {
  const sources = await Promise.all(inputs.map((bytes) => PDFDocument.load(bytes)));
  if (!sources.length) throw Error('Choose a PDF first.');
  const outputs: Uint8Array[] = [];
  const save = async (source: PDFDocument, pages: number[]) => {
    signal?.throwIfAborted();
    const output = await PDFDocument.create();
    for (const page of await output.copyPages(source, pages)) output.addPage(page);
    outputs.push(await output.save());
  };
  if (operation === 'merge') {
    const output = await PDFDocument.create();
    for (const source of sources) {
      signal?.throwIfAborted();
      for (const page of await output.copyPages(source, source.getPageIndices()))
        output.addPage(page);
    }
    outputs.push(await output.save());
  } else {
    const source = sources[0],
      selected = pageSelection(
        splitGroups && operation === 'split' ? selection.replaceAll(';', ',') : selection,
        source.getPageCount(),
      );
    if (operation === 'rotate') {
      if (![90, 180, 270].includes(angle)) throw Error('Invalid rotation.');
      for (const index of new Set(selected)) {
        const page = source.getPage(index);
        page.setRotation(degrees((page.getRotation().angle + angle) % 360));
      }
      outputs.push(await source.save());
    } else if (operation === 'split') {
      if (splitGroups && selection.trim()) {
        for (const group of selection.split(';'))
          await save(source, pageSelection(group, source.getPageCount()));
      } else for (const index of selected) await save(source, [index]);
    } else await save(source, selected);
  }
  signal?.throwIfAborted();
  return outputs;
}
