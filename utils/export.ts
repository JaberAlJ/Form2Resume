
import { ResumeData } from '../types';

export const exportToHtml = (data: ResumeData) => {
  const container = document.getElementById('resume-container');
  if (!container) return;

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

export const exportToJson = (data: ResumeData) => {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${data.header.fullName.replace(/\s+/g, '_')}_ResumeData.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const printToPdf = () => {
  window.print();
};
