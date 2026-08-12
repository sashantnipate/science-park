'use client';

export function registerMoonClamp(AFRAME: any, THREE: any) {
    if (!AFRAME || !THREE) return;

    AFRAME.registerComponent('moon-surface-snap', {
        init: function () {
            const snapToSurface = () => {
                const terrain = this.el.sceneEl?.querySelector('#moonTerrain');
                const terrainMesh = terrain?.getObject3D('mesh');
                const obj = this.el.object3D;
                if (!terrainMesh || !obj) return;

                const raycaster = new THREE.Raycaster();
                const rayOrigin = new THREE.Vector3(obj.position.x, 50.0, obj.position.z);
                raycaster.set(rayOrigin, new THREE.Vector3(0, -1, 0));

                const intersects = raycaster.intersectObject(terrainMesh, true);
                if (intersects.length > 0) {
                    obj.position.y = intersects[0].point.y;
                }
            };

            this.el.sceneEl?.addEventListener('terrain-ready', snapToSurface);
            this.el.addEventListener('loaded', snapToSurface);
        },
    });

    AFRAME.registerComponent('moon-ground-clamping', {
        schema: {
            eyeHeight: { type: 'number', default: 0.03 },
        },
        init: function () {
            this.raycaster = new THREE.Raycaster();
            this.downVector = new THREE.Vector3(0, -1, 0);
            this.lastCheck = 0;
            this.targetY = 0.1;
        },
        tick: function (time: number) {
            const terrain = this.el.sceneEl?.querySelector('#moonTerrain');
            const terrainMesh = terrain?.getObject3D('mesh');
            if (!terrainMesh) return;

            const rigPosition = this.el.object3D.position;

            if (time - this.lastCheck > 20) {
                this.lastCheck = time;
                const rayOrigin = new THREE.Vector3(rigPosition.x, rigPosition.y + 50.0, rigPosition.z);
                this.raycaster.set(rayOrigin, this.downVector);

                const intersects = this.raycaster.intersectObject(terrainMesh, true);
                if (intersects.length > 0) {
                    this.targetY = intersects[0].point.y + this.data.eyeHeight;
                }
            }

            rigPosition.y += (this.targetY - rigPosition.y) * 0.15;
        },
    });
}
