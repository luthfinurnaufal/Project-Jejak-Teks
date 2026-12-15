// Pembaca berkas lokal dan pemuat OCR.

const LIBRARY_URLS = {
  mammoth: "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.13.0/mammoth.browser.min.js",
  tesseract: "https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js"
};
const LIBRARY_INTEGRITY = {
  mammoth: "sha384-8NWE3bZDrmRI4IePMoQaEoLhAQ1MmRMJkdNgnGiHRFanTqsFKr0TmK6aSZvFJ/PO",
  tesseract: "sha384-r1ru3tcf6FhnCFR4B7pIFG+BhFF9LlFtz/P1y4pblWn3AGs9y3lBx5SKLNf4+rED"
};
const PDFJS_VERSION = "6.5.438";
const MAX_PDF_PAGES = 30;
export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
export const SUPPORTED_FILE_EXTENSIONS = new Set(["txt", "jpg", "jpeg", "png", "pdf", "docx"]);
const scriptPromises = new Map();
let pdfJsPromise;

function createFileError(code) {
  return Object.assign(new Error(code), { code });
}

function loadScript(globalName, src, integrity) {
  if (window[globalName]) return Promise.resolve(window[globalName]);
  if (scriptPromises.has(src)) return scriptPromises.get(src);

  const promise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    if (integrity) script.integrity = integrity;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.referrerPolicy = "no-referrer";
    script.addEventListener("load", () => {
      if (window[globalName]) {
        resolve(window[globalName]);
      } else {
        scriptPromises.delete(src);
        script.remove();
        reject(createFileError("library"));
      }
    }, { once: true });
    script.addEventListener("error", () => {
      scriptPromises.delete(src);
      script.remove();
      reject(createFileError("library"));
    }, { once: true });
    document.head.append(script);
  });

  scriptPromises.set(src, promise);
  return promise;
}

// shortcut: pdf.js module import cannot carry SRI; self-host it if CDN trust is not acceptable.
function loadPdfJs() {
  if (!pdfJsPromise) {
    const baseUrl = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build`;
    pdfJsPromise = import(`${baseUrl}/pdf.mjs`).then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = `${baseUrl}/pdf.worker.mjs`;
      return pdfjs;
    }).catch(() => {
      pdfJsPromise = undefined;
      throw createFileError("library");
    });
  }

  return pdfJsPromise;
}

async function createOcrWorker(fileStatus) {
  const tesseract = await loadScript("Tesseract", LIBRARY_URLS.tesseract, LIBRARY_INTEGRITY.tesseract);
  let announcedPercent = 0;
  fileStatus.textContent = "Menyiapkan OCR. Data bahasa mungkin perlu diunduh saat pertama kali.";

  try {
    return await tesseract.createWorker("ind+eng", 1, {
      logger: ({ status, progress }) => {
        if (status !== "recognizing text" || !Number.isFinite(progress)) return;

        const percent = Math.round(progress * 100);
        if (percent >= announcedPercent + 10 || percent === 100) {
          announcedPercent = percent;
          fileStatus.textContent = `Mengenali teks... ${percent}%`;
        }
      }
    });
  } catch {
    throw createFileError("library");
  }
}

async function extractImageText(file, fileStatus) {
  const worker = await createOcrWorker(fileStatus);

  try {
    const result = await worker.recognize(file);
    return result.data.text;
  } finally {
    await worker.terminate();
  }
}

async function extractPdfText(file, fileStatus) {
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({ data });
  const pageTexts = [];
  let worker;

  try {
    const pdf = await loadingTask.promise;
    if (pdf.numPages > MAX_PDF_PAGES) throw createFileError("pdf-pages");

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      fileStatus.textContent = `Membaca halaman ${pageNumber} dari ${pdf.numPages}...`;
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => `${item.str ?? ""}${item.hasEOL ? "\n" : " "}`)
        .join("")
        .trim();

      if (pageText) {
        pageTexts.push(pageText);
      } else {
        worker ??= await createOcrWorker(fileStatus);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext("2d", { willReadFrequently: true });

        if (!context) throw createFileError("pdf-render");

        await page.render({ canvasContext: context, viewport }).promise;
        const result = await worker.recognize(canvas);
        pageTexts.push(result.data.text);
        canvas.width = 0;
        canvas.height = 0;
      }

      page.cleanup();
    }

    return pageTexts.join("\n");
  } finally {
    const cleanupTasks = [loadingTask.destroy()];
    if (worker) cleanupTasks.push(worker.terminate());
    await Promise.allSettled(cleanupTasks);
  }
}

// Ekstrak isi tanpa mengirim berkas ke server.
export async function extractFileText(file, extension, fileStatus) {
  if (extension === "txt") return file.text();

  if (extension === "docx") {
    const mammoth = await loadScript("mammoth", LIBRARY_URLS.mammoth, LIBRARY_INTEGRITY.mammoth);
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return result.value;
  }

  if (extension === "pdf") return extractPdfText(file, fileStatus);
  return extractImageText(file, fileStatus);
}

export function getFileErrorMessage(error) {
  if (error?.code === "pdf-pages") return `PDF dibatasi hingga ${MAX_PDF_PAGES} halaman.`;
  if (error?.code === "library") return "Pembaca berkas tidak dapat dimuat. Periksa koneksi internet lalu coba lagi.";
  if (error?.code === "pdf-render") return "Halaman PDF tidak dapat diproses di browser ini.";
  return "Berkas tidak dapat dibaca. Pastikan berkas tidak rusak dan coba lagi.";
}
