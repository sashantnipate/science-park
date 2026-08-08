export const registerTerrainWalker = (AFRAME: any, THREE: any) => {
    if (AFRAME.components['terrain-walker']) return;

    AFRAME.registerComponent('terrain-walker', {
        schema: {
            terrain: { type: 'selector', default: '#terrain' },
            playerHeight: { type: 'number', default: 30.0 }
        },
        init: function (this: any) {
            this.raycaster = new THREE.Raycaster();
            this.down = new THREE.Vector3(0, -1, 0);
            this.origin = new THREE.Vector3();
        },
        tick: function (this: any) {
            if (!this.data.terrain) return;
            const mesh = this.data.terrain.getObject3D('mesh');
            if (!mesh) return;

            const cameraEl = this.el.querySelector('[camera]');
            if (cameraEl) {
                cameraEl.object3D.getWorldPosition(this.origin);
            } else {
                this.origin.copy(this.el.object3D.position);
            }

            this.origin.y += 5000; // Clears 50x scaled mountain peaks

            this.raycaster.set(this.origin, this.down);
            const intersects = this.raycaster.intersectObject(mesh, true);

            if (intersects.length > 0) {
                const groundY = intersects[0].point.y;
                const targetWorldY = groundY + this.data.playerHeight;

                const cameraOffsetY = cameraEl ? cameraEl.object3D.position.y : 0;
                // Strictly lock height to exact target, no smoothing
                this.el.object3D.position.y = targetWorldY - cameraOffsetY;
            }
        }
    });
};
