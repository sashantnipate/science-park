export const registerDebugTerrain = (AFRAME: any, THREE: any) => {
    if (AFRAME.components['debug-terrain']) return;

    AFRAME.registerComponent('debug-terrain', {
        init: function (this: any) {
            this.el.addEventListener('model-loaded', () => {
                const obj = this.el.getObject3D('mesh');
                if (obj) {
                    obj.traverse((node: any) => {
                        if (node.isMesh) {
                            node.frustumCulled = false;
                            if (node.material) {
                                node.material.transparent = true;
                                node.material.opacity = 1.0;
                                node.material.color = new THREE.Color("#ffb89e");
                                node.material.side = THREE.DoubleSide;
                                node.material.roughness = 1.0;
                                node.material.metalness = 0.0;
                                node.material.needsUpdate = true;
                            }
                        }
                    });
                }
            });
        }
    });
};
