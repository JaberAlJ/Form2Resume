
import { ResumeData } from '../types';

export const exportToHtml = (data: ResumeData) => {
  const container = document.getElementById('resume-container');
  if (!container) return;

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>${data.header.fullName} - Resume</title>
      <style>
        body { margin: 0; padding: 0; background: white; }
        ${(container.previousSibling as HTMLStyleElement)?.innerHTML || ''}
      </style>
    </head>
    <body>
      ${container.innerHTML}
    </body>
    </html>
  `;

  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${data.header.fullName.replace(/\s+/g, '_')}_Resume.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const printToPdf = () => {
  window.print();
};
