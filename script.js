
const upload = document.getElementById("upload");

const originalCanvas = document.getElementById("originalCanvas");
const resultCanvas = document.getElementById("resultCanvas");

const originalCtx = originalCanvas.getContext("2d");
const resultCtx = resultCanvas.getContext("2d");

const brightness = document.getElementById("brightness");
const contrast = document.getElementById("contrast");

const brightnessValue = document.getElementById("brightnessValue");
const contrastValue = document.getElementById("contrastValue");

const grayscaleBtn = document.getElementById("grayscaleBtn");
const resetBtn = document.getElementById("resetBtn");
const downloadBtn = document.getElementById("downloadBtn");

const fileName = document.getElementById("fileName");
const dimensions = document.getElementById("dimensions");
const pixelInfo = document.getElementById("pixelInfo");

let originalImageData = null;
let grayscale = false;


// 1. Upload Image

upload.addEventListener("change", function(event) {

    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image!");
        return;
    }

    const image = new Image();
    const imageURL = URL.createObjectURL(file);

    image.onload = function() {

        originalCanvas.width = image.naturalWidth;
        originalCanvas.height = image.naturalHeight;

        resultCanvas.width = image.naturalWidth;
        resultCanvas.height = image.naturalHeight;

        originalCtx.drawImage(image, 0, 0);

        // Store original pixel data
        originalImageData = originalCtx.getImageData(
            0, 0,
            originalCanvas.width,
            originalCanvas.height
        );

        fileName.textContent = "Selected: " + file.name;

        dimensions.textContent =
            "Image dimensions: " +
            image.naturalWidth + " × " + image.naturalHeight;

        grayscale = false;

        brightness.value = 0;
        contrast.value = 0;

        brightnessValue.textContent = 0;
        contrastValue.textContent = 0;

        applyProcessing();

        URL.revokeObjectURL(imageURL);
    };

    image.onerror = function() {
        alert("Unable to load this image.");
        URL.revokeObjectURL(imageURL);
    };

    image.src = imageURL;

});


// 2. Apply Image Processing

function applyProcessing() {

    if (!originalImageData) {
        return;
    }

    const imageData = new ImageData(
        new Uint8ClampedArray(originalImageData.data),
        originalImageData.width,
        originalImageData.height
    );

    const data = imageData.data;

    const bright = Number(brightness.value);
    const cont = Number(contrast.value);

    // Contrast calculation
    const factor =
        (259 * (cont + 255)) / (255 * (259 - cont));

    // Process every pixel
    for (let i = 0; i < data.length; i += 4) {

        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        // Apply contrast
        r = factor * (r - 128) + 128;
        g = factor * (g - 128) + 128;
        b = factor * (b - 128) + 128;

        // Apply brightness
        r += bright;
        g += bright;
        b += bright;

        // Convert into grayscale
        if (grayscale) {

            const gray =
                0.299 * r +
                0.587 * g +
                0.114 * b;

            r = gray;
            g = gray;
            b = gray;
        }

        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;

        // Alpha value remains unchanged
    }

    // Display processed image
    resultCtx.putImageData(imageData, 0, 0);

}


// 3. Brightness Control

brightness.addEventListener("input", function() {

    brightnessValue.textContent = brightness.value;

    applyProcessing();

});


// 4. Contrast Control

contrast.addEventListener("input", function() {

    contrastValue.textContent = contrast.value;

    applyProcessing();

});


// 5. Grayscale Button

grayscaleBtn.addEventListener("click", function() {

    if (!originalImageData) {
        alert("Please upload an image first!");
        return;
    }

    grayscale = !grayscale;

    grayscaleBtn.textContent =
        grayscale ? "Show Colour" : "Grayscale";

    applyProcessing();

});


// 6. Reset Image

resetBtn.addEventListener("click", function() {

    if (!originalImageData) {
        alert("Please upload an image first!");
        return;
    }

    brightness.value = 0;
    contrast.value = 0;

    brightnessValue.textContent = 0;
    contrastValue.textContent = 0;

    grayscale = false;

    grayscaleBtn.textContent = "Grayscale";

    applyProcessing();

});


// 7. Download Processed Image

downloadBtn.addEventListener("click", function() {

    if (!originalImageData) {
        alert("Please upload an image first!");
        return;
    }

    const link = document.createElement("a");

    link.download = "processed-image.png";

    link.href = resultCanvas.toDataURL("image/png");

    link.click();

});


// 8. Display Pixel Matrix Information

function showPixelMatrix() {

    if (!originalImageData) return;

    const data = originalImageData.data;

    const width = originalImageData.width;

    let result = "First 3 × 3 pixel matrix (RGB): ";

    for (let row = 0; row < Math.min(3, originalImageData.height); row++) {

        result += "\n[";

        for (let col = 0; col < Math.min(3, width); col++) {

            const index = (row * width + col) * 4;

            const r = data[index];
            const g = data[index + 1];
            const b = data[index + 2];

            result += `(${r}, ${g}, ${b}) `;

        }

        result += "] ";

    }

    pixelInfo.textContent = result;

}


const rgbCanvas = document.getElementById("rgbCanvas");
const rgbCtx = rgbCanvas.getContext("2d");

let rgbImageData = null;

// UPLOAD IMAGE

document.getElementById("rgbUpload").addEventListener(
    "change", function(event) {

    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image.");
        return;
    }

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = function() {

        // Resize image for readable matrix
        const maxSize = 15;

        const scale = Math.min(
            1,
            maxSize / Math.max(img.width, img.height)
        );

        rgbCanvas.width = Math.max(
            1, Math.round(img.width * scale)
        );

        rgbCanvas.height = Math.max(
            1, Math.round(img.height * scale)
        );

        rgbCtx.drawImage(
            img,
            0,
            0,
            rgbCanvas.width,
            rgbCanvas.height
        );

        rgbImageData = rgbCtx.getImageData(
            0,
            0,
            rgbCanvas.width,
            rgbCanvas.height
        );

        generateRGBMatrix();

        URL.revokeObjectURL(url);
    };

    img.onerror = function() {
        alert("Unable to load image.");
        URL.revokeObjectURL(url);
    };

    img.src = url;
});

// GENERATE RGB MATRIX

function generateRGBMatrix() {

    if (!rgbImageData) {
        alert("Please upload an image first!");
        return;
    }

    const width = rgbCanvas.width;
    const height = rgbCanvas.height;

    const data = rgbImageData.data;

    let table = "<tr><th>Y/X</th>";

    for (let x = 0; x < width; x++) {
        table += `<th>${x}</th>`;
    }

    table += "</tr>";

    for (let y = 0; y < height; y++) {

        table += `<tr><th>${y}</th>`;

        for (let x = 0; x < width; x++) {

            const index = (y * width + x) * 4;

            const R = data[index];
            const G = data[index + 1];
            const B = data[index + 2];

            table += `
                <td style="background-color:rgb(${R},${G},${B});">
                    <span style="
                        background:white;
                        padding:3px;
                        border-radius:4px;
                        color:black;
                    ">
                        (${R},${G},${B})
                    </span>
                </td>
            `;
        }

        table += "</tr>";
    }

    document.getElementById("rgbTable").innerHTML = table;

    document.getElementById("rgbDimensions").textContent =
        `Width: ${width} | Height: ${height} | Total Pixels: ${width * height}`;
}

// DOWNLOAD RGB MATRIX

function downloadRGB() {

    if (!rgbImageData) {
        alert("Upload an image first!");
        return;
    }

    const width = rgbCanvas.width;
    const height = rgbCanvas.height;
    const data = rgbImageData.data;

    let csv = "Y/X,";

    csv += Array.from(
        { length: width },
        (_, i) => i
    ).join(",") + "\n";

    for (let y = 0; y < height; y++) {

        let row = [y];

        for (let x = 0; x < width; x++) {

            const index = (y * width + x) * 4;

            const R = data[index];
            const G = data[index + 1];
            const B = data[index + 2];

            row.push(`"(${R},${G},${B})"`);
        }

        csv += row.join(",") + "\n";
    }

    const blob = new Blob(
        [csv],
        { type: "text/csv" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "RGB_Pixel_Matrix.csv";
    link.click();

    URL.revokeObjectURL(url);
}
