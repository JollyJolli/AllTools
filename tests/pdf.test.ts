import { it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { editPdf, pageSelection } from '../src/pdf';
it('preserves page identity for merge, extract, reorder, split and rotation', async () => {
  const source = await PDFDocument.create();
  source.addPage([200, 300]);
  source.addPage([400, 500]);
  const bytes = await source.save();
  for (const operation of ['extract', 'reorder'] as const) {
    const [result] = await editPdf([bytes], operation, '2,1');
    const doc = await PDFDocument.load(result);
    expect(doc.getPages().map((p) => p.getWidth())).toEqual([400, 200]);
  }
  const [merged] = await editPdf([bytes, bytes], 'merge');
  expect((await PDFDocument.load(merged)).getPageCount()).toBe(4);
  const split = await editPdf([bytes], 'split');
  expect(split).toHaveLength(2);
  const grouped = await editPdf([bytes], 'split', '2;1-2', 90, undefined, true);
  expect((await PDFDocument.load(grouped[1])).getPageCount()).toBe(2);
  expect((await PDFDocument.load(split[1])).getPage(0).getWidth()).toBe(400);
  const [rotated] = await editPdf([bytes], 'rotate', '2', 90);
  expect((await PDFDocument.load(rotated)).getPages().map((p) => p.getRotation().angle)).toEqual([
    0, 90,
  ]);
  expect(() => pageSelection('0', 2)).toThrow();
  await expect(editPdf([new Uint8Array([0, 1, 2])], 'merge')).rejects.toThrow();
});
