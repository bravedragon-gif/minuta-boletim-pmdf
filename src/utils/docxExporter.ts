import {
  AlignmentType,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  TextRun,
  UnderlineType,
  type ParagraphChild,
} from 'docx';
import type { MinutaMetadata, PublicacaoItem } from '../types/minuta';
import {
  extractSeiLinksFromFormValues,
  tokenizeTextWithSeiLinks,
  type SeiDocLink,
} from './seiLinks';
import {
  assembleMinutaStructure,
  getItemEffectiveText,
} from './textGenerators';

const FONT = 'Times New Roman';

function createTextParagraph(
  text: string,
  options?: {
    bold?: boolean;
    sizeHalfPt?: number;
    alignment?: (typeof AlignmentType)[keyof typeof AlignmentType];
    spaceBefore?: number;
    spaceAfter?: number;
    links?: SeiDocLink[];
  }
): Paragraph {
  const lines = text.split('\n');
  const children: ParagraphChild[] = [];
  const links = options?.links ?? [];

  lines.forEach((line, idx) => {
    if (idx > 0) {
      children.push(new TextRun({ break: 1 }));
    }
    const segments = tokenizeTextWithSeiLinks(line, links);
    for (const seg of segments) {
      if (seg.type === 'link') {
        children.push(
          new ExternalHyperlink({
            link: seg.url,
            children: [
              new TextRun({
                text: seg.label,
                font: FONT,
                bold: options?.bold ?? false,
                size: options?.sizeHalfPt ?? 22,
                color: '0563C1',
                underline: { type: UnderlineType.SINGLE },
              }),
            ],
          })
        );
      } else {
        children.push(
          new TextRun({
            text: seg.value,
            font: FONT,
            bold: options?.bold ?? false,
            size: options?.sizeHalfPt ?? 22, // 11pt = 22 half-points
          })
        );
      }
    }
  });

  return new Paragraph({
    alignment: options?.alignment ?? AlignmentType.LEFT,
    spacing: {
      before: options?.spaceBefore ?? 0,
      after: options?.spaceAfter ?? 140,
      line: 276, // ~1.15 spacing
    },
    children,
  });
}

export async function downloadMinutaDocx(
  metadata: MinutaMetadata,
  items: PublicacaoItem[]
): Promise<void> {
  const assembled = assembleMinutaStructure(items);
  const children: Paragraph[] = [];

  // Cabeçalho institucional PMDF
  children.push(
    createTextParagraph('POLÍCIA MILITAR DO DISTRITO FEDERAL', {
      bold: true,
      sizeHalfPt: 22,
      alignment: AlignmentType.CENTER,
      spaceAfter: 200,
    })
  );

  // MINUTA XXX Boletim Ostensivo
  children.push(
    createTextParagraph(
      `MINUTA ${metadata.numeroMinuta.trim() || '___'} ${metadata.tipoBoletim.trim() || 'Boletim Ostensivo'}`,
      {
        bold: true,
        sizeHalfPt: 24,
        alignment: AlignmentType.LEFT,
        spaceAfter: 180,
      }
    )
  );

  // ATOS DO ...
  children.push(
    createTextParagraph(
      (
        metadata.tituloAtos.trim() ||
        'ATOS DO CHEFE DO DEPARTAMENTO DE LOGÍSTICA E FINANÇAS'
      ).toUpperCase(),
      {
        sizeHalfPt: 22,
        alignment: AlignmentType.CENTER,
        spaceAfter: 260,
      }
    )
  );

  // Partes 1ª a 6ª
  for (const parte of assembled) {
    children.push(
      createTextParagraph(parte.titulo, {
        sizeHalfPt: 22,
        spaceBefore: 180,
        spaceAfter: 140,
      })
    );

    if (parte.subsections.length === 0) {
      children.push(
        createTextParagraph('Sem alteração', {
          sizeHalfPt: 21,
          spaceAfter: 160,
        })
      );
      continue;
    }

    if (parte.subtituloFixo) {
      children.push(
        createTextParagraph(parte.subtituloFixo, {
          sizeHalfPt: 21,
          spaceBefore: 60,
          spaceAfter: 140,
        })
      );
    }

    for (const sub of parte.subsections) {
      children.push(
        createTextParagraph(sub.letraLabel, {
          sizeHalfPt: 21,
          spaceBefore: 60,
          spaceAfter: 140,
        })
      );

      for (const cat of sub.categories) {
        if (cat.numeroLabel) {
          children.push(
            createTextParagraph(cat.numeroLabel, {
              sizeHalfPt: 21,
              spaceBefore: 80,
              spaceAfter: 140,
            })
          );
        }

        for (const group of cat.groups) {
          if (group.grupoTitulo) {
            children.push(
              createTextParagraph(group.grupoTitulo, {
                sizeHalfPt: 21,
                spaceBefore: 120,
                spaceAfter: 140,
              })
            );
          }

          for (const item of group.items) {
            const itemLinks = extractSeiLinksFromFormValues(item.formValues);
            const paragraphs = getItemEffectiveText(item).split(/\n\s*\n/);
            for (const para of paragraphs) {
              const clean = para.trim();
              if (!clean) continue;
              children.push(
                createTextParagraph(clean, {
                  sizeHalfPt: 21,
                  alignment: AlignmentType.JUSTIFIED,
                  spaceAfter: 150,
                  links: itemLinks,
                })
              );
            }
          }
        }
      }
    }
  }

  // Signatário
  const assinante = [
    metadata.assinanteNome.trim().toUpperCase(),
    metadata.assinanteMatricula.trim(),
  ]
    .filter(Boolean)
    .join(' - ');

  if (assinante) {
    children.push(
      createTextParagraph(assinante, {
        sizeHalfPt: 22,
        alignment: AlignmentType.CENTER,
        spaceBefore: 360,
        spaceAfter: 0,
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width in twips (210mm)
              height: 16838, // A4 height in twips (297mm)
            },
            margin: {
              top: 1440,
              right: 1440,
              bottom: 1440,
              left: 1440,
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const num = (metadata.numeroMinuta || 'sem-numero').replace(
    /[^a-zA-Z0-9_-]/g,
    ''
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = `MINUTA_${num}_Boletim_Ostensivo.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
