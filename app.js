// Point this to your actual PDF filename in your GitHub repository
const pdfUrl = 'sample.pdf'; 

// Configure PDF.js Worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';

const book = document.querySelector("#book");
const prevBtn = document.querySelector("#prev-btn");
const nextBtn = document.querySelector("#next-btn");

let pdfDoc = null;
let currentSheet = 1;
let totalSheets = 0;

// Initialize and Load PDF
pdfjsLib.getDocument(pdfUrl).promise.then(pdf => {
    pdfDoc = pdf;
    buildFlipbook();
}).catch(err => {
    console.error("Error loading PDF: ", err);
    alert("Could not load PDF. Make sure 'sample.pdf' is in the same folder.");
});

// Creates HTML elements dynamically based on PDF page count
async function buildFlipbook() {
    const totalPages = pdfDoc.numPages;
    totalSheets = Math.ceil(totalPages / 2);

    for (let i = 1; i <= totalSheets; i++) {
        const paper = document.createElement('div');
        paper.className = 'paper';
        paper.id = `p${i}`;
        paper.style.zIndex = totalSheets - i + 1; // Stack pages properly

        // Front Face (Odd PDF page)
        const front = document.createElement('div');
        front.className = 'front';
        const canvasFront = document.createElement('canvas');
        front.appendChild(canvasFront);
        paper.appendChild(front);
        await renderPage((i * 2) - 1, canvasFront);

        // Back Face (Even PDF page)
        const back = document.createElement('div');
        back.className = 'back';
        const canvasBack = document.createElement('canvas');
        back.appendChild(canvasBack);
        paper.appendChild(back);
        
        // If there's an even page available, render it. Otherwise leave it blank.
        if ((i * 2) <= totalPages) {
            await renderPage(i * 2, canvasBack);
        }

        book.appendChild(paper);
    }
    
    // Enable buttons once book is generated
    updateButtons();
}

// Render individual PDF page into a HTML5 Canvas
async function renderPage(pageNum, canvas) {
    try {
        const page = await pdfDoc.getPage(pageNum);
        const ctx = canvas.getContext('2d');
        
        // Set up high quality scale rendering
        const viewport = page.getViewport({ scale: 1.5 });
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
            canvasContext: ctx,
            viewport: viewport
        };
        await page.render(renderContext).promise;
    } catch (error) {
        console.error("Error rendering page " + pageNum, error);
    }
}

// Navigation Logic
function goNextPage() {
    if (currentSheet <= totalSheets) {
        const paper = document.querySelector(`#p${currentSheet}`);
        paper.classList.add("flipped");
        
        // Fix z-indexing after page flips over so previous pages don't clip through
        setTimeout(() => {
            paper.style.zIndex = currentSheet;
        }, 300);

        if (currentSheet === 1) {
            book.style.transform = "translateX(50%)";
        }
        if (currentSheet === totalSheets) {
            book.style.transform = "translateX(100%)";
        }
        
        currentSheet++;
        updateButtons();
    }
}

function goPrevPage() {
    if (currentSheet > 1) {
        currentSheet--;
        const paper = document.querySelector(`#p${currentSheet}`);
        paper.classList.remove("flipped");
        
        setTimeout(() => {
            paper.style.zIndex = totalSheets - currentSheet + 1;
        }, 100);

        if (currentSheet === 1) {
            book.style.transform = "translateX(0%)";
        } else if (currentSheet === totalSheets) {
            book.style.transform = "translateX(50%)";
        }

        updateButtons();
    }
}

function updateButtons() {
    prevBtn.disabled = currentSheet === 1;
    nextBtn.disabled = currentSheet > totalSheets;
}

// Event Listeners
nextBtn.addEventListener("click", goNextPage);
prevBtn.addEventListener("click", goPrevPage);