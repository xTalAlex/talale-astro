/** Opens a video element in fullscreen with native controls enabled. */
export function openVideoFullscreen(video: HTMLVideoElement | null): void {
  if (video !== null) {
    video.controls = true;
    video.muted = false;
    const exitFullscreen = () => {
      if (!document.fullscreenElement) {
        video.controls = false;
        document.removeEventListener("fullscreenchange", exitFullscreen);
      }
    };
    document.addEventListener("fullscreenchange", exitFullscreen);
    Promise.resolve(video.requestFullscreen?.()).catch(() => {
      video.controls = false;
      document.removeEventListener("fullscreenchange", exitFullscreen);
    });
  }
}
