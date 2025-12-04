import { Hands, HAND_CONNECTIONS } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

export class HandTracker {
  constructor(videoElement, onResults) {
    this.videoElement = videoElement;
    this.onResultsCallback = onResults;
    this.hands = null;
    this.camera = null;
  }

  init() {
    this.hands = new Hands({locateFile: (file) => {
      return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }});

    this.hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    this.hands.onResults(this.onResults.bind(this));

    this.camera = new Camera(this.videoElement, {
      onFrame: async () => {
        await this.hands.send({image: this.videoElement});
      },
      width: 640,
      height: 480
    });
  }

  start() {
    this.camera.start();
  }

  onResults(results) {
    if (this.onResultsCallback) {
      this.onResultsCallback(results);
    }
  }
}
