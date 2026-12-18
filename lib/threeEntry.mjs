export * from "../node_modules/three/build/three.module.js";
import { Timer } from "../node_modules/three/build/three.module.js";

/**
 * Drop-in for the deprecated THREE.Clock.
 * React Three Fiber still constructs a clock, and Three r183 warns on that class.
 * Timer is the replacement; these methods keep the old clock fields Fiber reads.
 */
export class Clock extends Timer {
  constructor() {
    super();
    this.elapsedTime = 0;
    this.oldTime = 0;
    this.autoStart = false;
    this.running = true;
    if (typeof document !== "undefined") this.connect(document);
  }

  getDelta() {
    this.update();
    const delta = super.getDelta();
    this.elapsedTime = this.getElapsed();
    this.oldTime = this.elapsedTime - delta;
    return delta;
  }

  getElapsedTime() {
    return this.getElapsed();
  }

  start() {
    this.running = true;
  }

  stop() {
    this.running = false;
  }
}
