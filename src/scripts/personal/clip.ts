// 영상 (figure[data-clip] on the work detail page): the poster shows first and nothing downloads
// (preload="none") until the play button is pressed. Without scripts the native controls stay.

document.querySelectorAll<HTMLElement>('[data-clip]').forEach((clip) => {
  const video = clip.querySelector('video');
  const play = clip.querySelector<HTMLButtonElement>('[data-clip-play]');
  if (!video || !play) return;

  video.controls = false;
  play.hidden = false;

  play.addEventListener('click', () => {
    play.hidden = true;
    video.controls = true;
    video.play().catch(() => {
      // playback refused: the native controls are there to try again
    });
    video.focus({ preventScroll: true });
  });

  // only one clip plays at a time
  video.addEventListener('play', () => {
    document.querySelectorAll<HTMLVideoElement>('[data-clip] video').forEach((other) => {
      if (other !== video) other.pause();
    });
  });
});

export {};
