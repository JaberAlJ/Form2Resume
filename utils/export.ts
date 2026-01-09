
import { ResumeData } from '../types';

export const exportToHtml = (data: ResumeData) => {
  const container = document.getElementById('resume-container');
  if (!container) return;

  // By using outerHTML, we preserve the "resume-wrapper" div and the <style> tag inside it.
  // This ensures that the class-based styles (like padding) are correctly applied 
  // to the top-level element in the exported file.
  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${data.header.fullName} - Resume</title>
  <style>
    body { 
      margin: 0; 
      padding: 0; 
      background-color: #f0f2f5; 
      display: flex; 
      justify-content: center; 
    }
    @media print {
      body { background-color: white; }
    }
    /* Ensure the resume looks like a page in the browser view */
    .resume-wrapper {
      box-shadow: 0 0 10px rgba(0,0,0,0.1);
      margin: 20px auto;
    }
    @media print {
      .resume-wrapper {
        box-shadow: none;
        margin: 0;
      }
    }
  </style>
</head>
<body>
  ${container.outerHTML}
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
