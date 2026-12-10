/**
 * Apoio dos testes da importação (5.8): monta um .xlsx FICTÍCIO em memória.
 * Nunca usa dados reais nem a planilha do usuário.
 */

import { strToU8, zipSync } from 'fflate';

export type ValorFicticio = string | number | boolean | Date | null;

export interface AbaFicticia {
  nome: string;
  estado?: 'visible' | 'hidden' | 'veryHidden';
  /** Linhas (a primeira costuma ser o cabeçalho); null = célula vazia */
  linhas: ValorFicticio[][];
}

const escapar = (t: string): string =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function letra(i: number): string {
  let n = i + 1;
  let s = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function serial(d: Date): number {
  return (d.getTime() - Date.UTC(1899, 11, 30)) / 86_400_000;
}

export function construirXlsxFicticio(abas: AbaFicticia[]): Uint8Array {
  const textos: string[] = [];
  const indiceTexto = (t: string): number => {
    const i = textos.indexOf(t);
    if (i >= 0) return i;
    textos.push(t);
    return textos.length - 1;
  };

  const arquivos: Record<string, Uint8Array> = {};
  abas.forEach((aba, n) => {
    const linhas = aba.linhas
      .map((linha, r) => {
        const celulas = linha
          .map((v, c) => {
            const ref = `${letra(c)}${r + 1}`;
            if (v === null) return '';
            if (v instanceof Date) return `<c r="${ref}" s="1"><v>${serial(v)}</v></c>`;
            if (typeof v === 'number') return `<c r="${ref}"><v>${v}</v></c>`;
            if (typeof v === 'boolean') return `<c r="${ref}" t="b"><v>${v ? 1 : 0}</v></c>`;
            return `<c r="${ref}" t="s"><v>${indiceTexto(v)}</v></c>`;
          })
          .join('');
        return `<row r="${r + 1}">${celulas}</row>`;
      })
      .join('');
    arquivos[`xl/worksheets/sheet${n + 1}.xml`] = strToU8(
      `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${linhas}</sheetData></worksheet>`,
    );
  });

  const folhas = abas
    .map((a, n) => {
      const estado = a.estado && a.estado !== 'visible' ? ` state="${a.estado}"` : '';
      return `<sheet name="${escapar(a.nome)}" sheetId="${n + 1}"${estado} r:id="rId${n + 1}"/>`;
    })
    .join('');
  arquivos['xl/workbook.xml'] = strToU8(
    `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${folhas}</sheets></workbook>`,
  );
  arquivos['xl/_rels/workbook.xml.rels'] = strToU8(
    `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${abas
      .map(
        (_, n) =>
          `<Relationship Id="rId${n + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${n + 1}.xml"/>`,
      )
      .join('')}</Relationships>`,
  );
  arquivos['xl/styles.xml'] = strToU8(
    `<?xml version="1.0" encoding="UTF-8"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="14"/></cellXfs></styleSheet>`,
  );
  arquivos['xl/sharedStrings.xml'] = strToU8(
    `<?xml version="1.0" encoding="UTF-8"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${textos
      .map((t) => `<si><t xml:space="preserve">${escapar(t)}</t></si>`)
      .join('')}</sst>`,
  );
  return zipSync(arquivos);
}
