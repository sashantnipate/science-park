'use client';

export function registerMoonMaterials(AFRAME: any, THREE: any) {
    if (!AFRAME || !THREE) return;

    AFRAME.registerComponent('earth-material-fix', {
        init: function () {
            this.el.addEventListener('model-loaded', () => {
                const obj = this.el.getObject3D('mesh');
                if (!obj) return;

                const textureLoader = new THREE.TextureLoader();
                const earthTexture = textureLoader.load(
                    'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg'
                );

                obj.traverse((node: any) => {
                    if (node.isMesh && node.material) {
                        node.castShadow = false;
                        node.receiveShadow = false;

                        node.material = new THREE.MeshBasicMaterial({
                            map: earthTexture,
                            color: 0xffffff,
                        });
                    }
                });
            });
        },
    });

    AFRAME.registerComponent('lander-material-fix', {
        init: function () {
            this.el.addEventListener('model-loaded', () => {
                const obj = this.el.getObject3D('mesh');
                if (!obj) return;

                obj.traverse((node: any) => {
                    if (node.isMesh) {
                        node.castShadow = true;
                        node.receiveShadow = true;

                        if (node.material) {
                            node.material.roughness = 0.4;
                            node.material.metalness = 0.2;

                            if (node.material.color) {
                                node.material.emissive = new THREE.Color(0x111111);
                                node.material.emissiveIntensity = 0.1;
                            }
                            node.material.needsUpdate = true;
                        }
                    }
                });
            });
        },
    });

    AFRAME.registerComponent('rover-material-fix', {
        init: function () {
            this.el.addEventListener('model-loaded', () => {
                const obj = this.el.getObject3D('mesh');
                if (!obj) return;

                obj.traverse((node: any) => {
                    if (node.isMesh) {
                        node.castShadow = true;
                        node.receiveShadow = true;

                        if (node.material) {
                            node.material.roughness = 0.5;
                            node.material.metalness = 0.1;
                            node.material.needsUpdate = true;
                        }
                    }
                });
            });
        },
    });
}
