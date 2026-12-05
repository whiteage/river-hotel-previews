// The browser may replace a srcset candidate while the host expands the frame.
// Wait for the selected image's load event even if a previous decode was aborted.
export function imageReady(image) {
  if (image.complete && image.currentSrc) {
    return image.naturalWidth ? Promise.resolve() : Promise.reject(new Error('Image unavailable'));
  }
  return new Promise((resolve, reject) => {
    function finish(event) {
      image.removeEventListener('load', finish);
      image.removeEventListener('error', finish);
      if (event.type === 'load' && image.naturalWidth) resolve();
      else reject(new Error('Image unavailable'));
    }
    image.addEventListener('load', finish);
    image.addEventListener('error', finish);
  });
}
