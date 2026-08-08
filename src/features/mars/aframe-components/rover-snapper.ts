export const registerRoverSnapper = (AFRAME: any, THREE: any) => {
    if (AFRAME.components['rover-snapper']) return;

    AFRAME.registerComponent('rover-snapper', {
        schema: {
            terrain: { type: 'selector', default: '#terrain' },
            heightOffset: { type: 'number', default: 0.2 }
        },
        init: function (this: any) {
            this.raycaster = new THREE.Raycaster();
            this.down = new THREE.Vector3(0, -1, 0);
            this.origin = new THREE.Vector3();
            this.upVector = new THREE.Vector3(0, 1, 0);
            this.initialYaw = THREE.MathUtils.degToRad(this.el.getAttribute('rotation')?.y || 0);
        },
        tick: function (this: any) {
            if (!this.data.terrain) return;
            const mesh = this.data.terrain.getObject3D('mesh');
            if (!mesh) return;

            this.origin.copy(this.el.object3D.position);
            this.origin.y += 5000;

            this.raycaster.set(this.origin, this.down);
            const intersects = this.raycaster.intersectObject(mesh, true);

            if (intersects.length > 0) {
                const hit = intersects[0];
                this.el.object3D.position.y = hit.point.y + this.data.heightOffset;

                if (hit.face) {
                    const normalMatrix = new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld);
                    const worldNormal = hit.face.normal.clone().applyMatrix3(normalMatrix).normalize();
                    const yawQuat = new THREE.Quaternion().setFromAxisAngle(this.upVector, this.initialYaw);
                    const tiltQuat = new THREE.Quaternion().setFromUnitVectors(this.upVector, worldNormal);
                    tiltQuat.multiply(yawQuat);
                    this.el.object3D.quaternion.copy(tiltQuat);
                }
            }
        }
    });
};
