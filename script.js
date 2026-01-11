const textarea = document.querySelector('textarea');
textarea.width = window.innerWidth;
textarea.height = window.innerHeight;

textarea.rows = Math.floor(textarea.height / 10);
textarea.cols = Math.floor(textarea.width / 10);

textarea.style.fontSize = '10px';
const rCanvas = document.createElement("canvas");
const rCtx = rCanvas.getContext('2d');

document.body.appendChild(rCanvas);

const video = document.querySelector('#video');
if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(function (stream) {
          video.srcObject = stream;
          main();
        })
        .catch(function (error) {
            console.error('Something went wrong accessing the webcam:', error);
            alert('Could not access the webcam. Please check permissions.');
        });
} else {
    alert('Your browser does not support the MediaDevices API or getUserMedia().');
}


async function main() {
  function updateRCanvas() {
    rCanvas.width = video.videoWidth;
    rCanvas.height = video.videoHeight;
    rCtx.drawImage(video, 0, 0, rCanvas.width, rCanvas.height);
  }
  function getData() {
    if (!rCanvas.width || !rCanvas.height) return null;
    return rCtx.getImageData(0, 0, rCanvas.width, rCanvas.height);
  }
  
  function loop() {
    updateRCanvas();
    const imageData = getData();
    const data = processData(imageData, rCanvas.width, rCanvas.height);
    textarea.value = (data) ? data.join('') : '';
    requestAnimationFrame(loop);
  }
  loop();
  
}

/**
 * 
 * @param {ImageData} imageData 
 */
function processData(imageData, width, height) {
   if (!imageData || !width || !height) return "";
   const rows = textarea.rows;
   const cols = textarea.cols;
 
   const result = [];
   const data = imageData.data;
 
   const cellW = width / cols;
   const cellH = height / rows;
 
   for (let row = 0; row < rows; row++) {
     for (let col = 0; col < cols; col++) {
       let sum = 0;
       let count = 0;
 
       const xStart = Math.floor(col * cellW);
       const xEnd   = Math.floor((col + 1) * cellW);
       const yStart = Math.floor(row * cellH);
       const yEnd   = Math.floor((row + 1) * cellH);
 
       for (let y = yStart; y < yEnd; y++) {
         for (let x = xStart; x < xEnd; x++) {
           const index = (x + y * width) * 4;
           const r = data[index];
           const g = data[index + 1];
           const b = data[index + 2];
           sum += (r + g + b) / (3 * 255);
           count++;
         }
       }
 
       const avg = sum / count;
       result.push(mapBrightness(avg));
       if (col === cols - 1) {
         result.push("\n");
       }
     }
   }
 
   return result;
}
 
function mapBrightness(brightness) {
  const map = "@#0*OCI:|,. ";
  return map[Math.floor(brightness * map.length)];
}