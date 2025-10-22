
// FIX: Add pdfjsLib to the global window interface to resolve TypeScript error.
declare global {
  interface Window {
    pdfjsLib: any;
  }
}

export async function extractTextFromPdf(file: File): Promise<string> {
  if (!file || file.type !== 'application/pdf') {
    throw new Error('Please select a valid PDF file.');
  }

  // FIX: This check is now valid due to the global declaration above.
  if (!window.pdfjsLib) {
    throw new Error('pdf.js library is not loaded.');
  }

  const fileReader = new FileReader();

  return new Promise((resolve, reject) => {
    fileReader.onload = async (event) => {
      if (!event.target?.result) {
        return reject(new Error('Failed to read file.'));
      }

      try {
        const typedarray = new Uint8Array(event.target.result as ArrayBuffer);
        // FIX: Use window.pdfjsLib for consistency.
        const pdf = await window.pdfjsLib.getDocument({ data: typedarray }).promise;
        let textContent = '';

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const text = await page.getTextContent();
          textContent += text.items.map((s: any) => s.str).join(' ');
        }

        resolve(textContent);
      } catch (error) {
        console.error('Error parsing PDF:', error);
        if (error instanceof Error) {
            reject(new Error(`Failed to parse PDF: ${error.message}`));
        } else {
            reject(new Error('An unknown error occurred during PDF parsing.'));
        }
      }
    };

    fileReader.onerror = () => {
      reject(new Error('Error reading the file.'));
    };

    fileReader.readAsArrayBuffer(file);
  });
}
