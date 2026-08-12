'use client';

export function registerMoonTerrain(AFRAME: any, THREE: any) {
    if (!AFRAME || !THREE) return;

    AFRAME.registerComponent('moon-terrain', {
        init: function () {
            this.el.addEventListener('model-loaded', () => {
                const obj = this.el.getObject3D('mesh');
                if (!obj) return;

                // Process Terrain Materials
                obj.traverse((node: any) => {
                    if (node.isMesh) {
                        node.castShadow = true;
                        node.receiveShadow = true;

                        if (node.material) {
                            node.material.roughness = 0.9;
                            node.material.metalness = 0.0;

                            if (node.material.map && node.material.map.image) {
                                const image = node.material.map.image;
                                const canvas = document.createElement('canvas');
                                canvas.width = image.width;
                                canvas.height = image.height;
                                const ctx = canvas.getContext('2d');
                                if (ctx) {
                                    ctx.drawImage(image, 0, 0);

                                    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                                    const data = imgData.data;

                                    for (let i = 0; i < data.length; i += 4) {
                                        let gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
                                        gray = Math.min(205, Math.max(50, gray * 1.08 + 35));

                                        data[i] = gray * 0.98;
                                        data[i + 1] = gray * 0.97;
                                        data[i + 2] = gray * 0.95;
                                    }

                                    ctx.putImageData(imgData, 0, 0);
                                    const newTexture = new THREE.CanvasTexture(canvas);
                                    newTexture.flipY = node.material.map.flipY;
                                    node.material.map = newTexture;
                                }
                            }
                            node.material.needsUpdate = true;
                        }
                    }
                });

                // Auto-center terrain mesh
                const box = new THREE.Box3().setFromObject(obj);
                const center = new THREE.Vector3();
                box.getCenter(center);
                obj.position.sub(center);

                this.el.sceneEl?.emit('terrain-ready');
            });
        },
    });
}
