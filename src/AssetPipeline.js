import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';

/**
 * External GLB/glTF & KTX2/Basis Asset Pipeline.
 *
 * When running from a hosted HTTP server with licensed external photogrammetry
 * or Blender/Mixamo assets placed under ./assets/manifest.json, this loader
 * streams them seamlessly and hands them to the world/character builders.
 *
 * In single-file `file://` standalone mode (ORUGALLU-The-Last-Empire.html),
 * manifest loading gracefully no-ops with zero errors so the built-in
 * procedural meshes remain 100% playable offline.
 */
export class AssetPipeline {
  constructor(renderer) {
    this.renderer = renderer;
    this.gltfLoader = new GLTFLoader();
    this.ktx2Loader = null;
    this.assets = new Map();
    this.manifest = null;

    // Optional KTX2 transcoder setup (only activated if ./assets/basis/ exists)
    if (window.location.protocol !== 'file:') {
      try {
        this.ktx2Loader = new KTX2Loader();
        this.ktx2Loader.setTranscoderPath('./assets/basis/');
        this.ktx2Loader.detectSupport(renderer);
        this.gltfLoader.setKTX2Loader(this.ktx2Loader);
      } catch {
        this.ktx2Loader = null;
      }
    }
  }

  async loadOptionalManifest() {
    if (window.location.protocol === 'file:') return null;
    try {
      const res = await fetch('./assets/manifest.json', { cache: 'no-cache' });
      if (!res.ok) return null;
      this.manifest = await res.json();
      const entries = Object.entries(this.manifest.models || {});
      await Promise.all(
        entries.map(async ([key, url]) => {
          try {
            const gltf = await this.gltfLoader.loadAsync(url);
            gltf.scene.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
              }
            });
            this.assets.set(key, gltf);
          } catch {
            // Fall back smoothly to procedural geometry
          }
        })
      );
      return this.manifest;
    } catch {
      return null;
    }
  }

  getModel(key) {
    const gltf = this.assets.get(key);
    return gltf ? gltf.scene.clone(true) : null;
  }

  dispose() {
    if (this.ktx2Loader) this.ktx2Loader.dispose();
  }
}
