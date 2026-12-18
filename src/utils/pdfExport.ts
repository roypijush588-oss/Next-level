import html2canvasLib from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { StudySheetRenderer } from '../components/StudySheetRenderer';

// Robust reference for ESM and bundled CJS runtimes
const html2canvas = (typeof html2canvasLib === 'function'
  ? html2canvasLib
  : (html2canvasLib as unknown as { default: typeof html2canvasLib }).default || html2canvasLib) as typeof html2canvasLib;

export interface PDFExportOptions {
  filename?: string;
  theme?: 'ruled' | 'graph' | 'sage' | 'dark' | 'auto';
  quality?: number;
  onProgress?: (stage: string) => void;
}

/**
 * Exports a styled notebook DOM element to a multi-page PDF document
 * maintaining exact notebook paper textures, colors, margin guides, layout, and KaTeX math formulas.
 */
export async function exportNotebookElementToPDF(
  element: HTMLElement,
  options: PDFExportOptions = {}
): Promise<boolean> {
  try {
    options.onProgress?.('Preparing notebook layout...');

    // Determine appropriate background color based on paper theme
    let bgColor = '#ffffff';
    if (options.theme === 'ruled') bgColor = '#FDFBF7';
    else if (options.theme === 'graph') bgColor = '#F8FAFC';
    else if (options.theme === 'sage') bgColor = '#F4F7F4';
    else if (options.theme === 'dark') bgColor = '#111217';

    options.onProgress?.('Capturing notebook pages in high definition...');

    const canvas = await html2canvas(element, {
      scale: 2, // 2x retina scale for crisp typography and math symbols
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: bgColor,
      windowWidth: element.scrollWidth || 800,
      windowHeight: element.scrollHeight || 1200,
      onclone: (clonedDoc) => {
        // Ensure no scrollbars or animation artifacts in cloned export
        const clonedEl = clonedDoc.querySelector('[data-notebook-export]') as HTMLElement;
        if (clonedEl) {
          clonedEl.style.maxHeight = 'none';
          clonedEl.style.overflow = 'visible';
          clonedEl.style.boxShadow = 'none';
        }
      }
    });

    options.onProgress?.('Compiling multi-page PDF document...');

    const imgData = canvas.toDataURL('image/jpeg', options.quality || 0.95);
    
    // Standard A4 dimensions in mm
    const pdfWidth = 210;
    const pdfHeight = 297;
    
    // Calculate total height of the rendered image scaled to A4 width
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;
    
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    // Multi-page calculation
    const totalPages = Math.max(1, Math.ceil(imgHeight / pdfHeight));

    for (let page = 0; page < totalPages; page++) {
      if (page > 0) {
        pdf.addPage();
      }
      
      const yOffset = -(page * pdfHeight);
      pdf.addImage(imgData, 'JPEG', 0, yOffset, pdfWidth, imgHeight, undefined, 'FAST');

      // Subtle notebook footer stamp on each PDF page
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      pdf.text(
        `AI Omni Tutor • Student Notebook | Page ${page + 1} of ${totalPages}`,
        15,
        pdfHeight - 8
      );
    }

    const safeName = (options.filename || 'Notebook_Study_Sheet')
      .replace(/[^a-zA-Z0-9_\u0980-\u09FF-]/g, '_')
      .slice(0, 50);

    pdf.save(`${safeName}.pdf`);
    return true;
  } catch (err) {
    console.error('PDF export failed:', err);
    throw err;
  }
}

/**
 * Generates a high-definition PDF document rendered with KaTeX math and StudySheetRenderer
 */
export async function exportMarkdownToPDF(content: string, title: string): Promise<boolean> {
  const tempContainer = document.createElement('div');
  tempContainer.style.position = 'absolute';
  tempContainer.style.left = '-9999px';
  tempContainer.style.top = '0px';
  tempContainer.style.width = '794px';
  tempContainer.style.padding = '32px 40px';
  tempContainer.style.backgroundColor = '#ffffff';
  tempContainer.style.color = '#0f172a';
  tempContainer.style.fontFamily = 'Plus Jakarta Sans, system-ui, -apple-system, sans-serif';
  tempContainer.style.boxSizing = 'border-box';
  tempContainer.setAttribute('data-notebook-export', 'true');

  const headerDiv = document.createElement('div');
  headerDiv.style.marginBottom = '20px';
  headerDiv.style.borderBottom = '2px solid #e2e8f0';
  headerDiv.style.paddingBottom = '12px';
  headerDiv.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between;">
      <div>
        <h1 style="font-size: 22px; font-weight: 800; color: #1e293b; margin: 0; font-family: system-ui, sans-serif;">${title || 'AI Generated Document'}</h1>
        <p style="font-size: 11px; color: #64748b; margin: 4px 0 0 0;">AI Omni Tutor • Student Notebook Official Export</p>
      </div>
      <div style="font-size: 10px; color: #94a3b8; font-family: monospace;">
        ${new Date().toLocaleDateString()}
      </div>
    </div>
  `;
  tempContainer.appendChild(headerDiv);

  const contentDiv = document.createElement('div');
  tempContainer.appendChild(contentDiv);

  document.body.appendChild(tempContainer);

  const root = createRoot(contentDiv);
  root.render(React.createElement(StudySheetRenderer, { content, theme: 'ruled', isExportMode: true }));

  // Allow KaTeX & DOM layout to settle completely before canvas capture
  await new Promise((resolve) => setTimeout(resolve, 400));

  let success = false;
  try {
    success = await exportNotebookElementToPDF(tempContainer, {
      filename: (title || 'AI_Document').replace(/[^a-zA-Z0-9_\u0980-\u09FF-]/g, '_'),
      theme: 'auto'
    });
  } catch (err) {
    console.error('PDF generation failed:', err);
  } finally {
    root.unmount();
    if (document.body.contains(tempContainer)) {
      document.body.removeChild(tempContainer);
    }
  }

  return success;
}

/**
 * Generates a clean PDF document directly from formatted text/markdown with KaTeX support
 */
export function generatePDFFromText(
  title: string,
  content: string,
  filename?: string
): void {
  exportMarkdownToPDF(content, title || filename || 'AI_Generated_Document').catch((err) => {
    console.error('generatePDFFromText error:', err);
  });
}

