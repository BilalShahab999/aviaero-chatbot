// pdf-helper.ts
import * as pdfParseModule from 'pdf-parse';

// Force TypeScript to treat it as a function
const pdfParse: (data: Buffer | Uint8Array) => Promise<{ text: string }> =
  require('pdf-parse').default || require('pdf-parse');

export default pdfParse;
