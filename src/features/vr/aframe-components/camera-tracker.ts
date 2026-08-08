export const registerCameraTracker = (AFRAME: any, THREE: any) => {
    if (AFRAME.components['camera-tracker']) return;

    AFRAME.registerComponent('camera-tracker', {
        init: function (this: any) {
            this.worldPos = new THREE.Vector3();
            this.worldEuler = new THREE.Euler(0, 0, 0, 'YXZ');
            this.lastUpdate = 0;
        },
        tick: function (this: any, time: number) {
            // Throttle updates to ~10fps for UI performance
            if (time - this.lastUpdate < 100) return;
            this.lastUpdate = time;

            this.el.object3D.getWorldPosition(this.worldPos);
            this.el.object3D.getWorldQuaternion(new THREE.Quaternion());
            this.worldEuler.setFromQuaternion(this.el.object3D.quaternion, 'YXZ');

            const posStr = `${this.worldPos.x.toFixed(2)} ${this.worldPos.y.toFixed(2)} ${this.worldPos.z.toFixed(2)}`;
            const rotStr = `${THREE.MathUtils.radToDeg(this.worldEuler.x).toFixed(1)} ${THREE.MathUtils.radToDeg(this.worldEuler.y).toFixed(1)} ${THREE.MathUtils.radToDeg(this.worldEuler.z).toFixed(1)}`;

            // Dispatch custom event for React components or HUD
            this.el.emit('camera-transform-update', {
                position: posStr,
                rotation: rotStr,
                rawPos: this.worldPos,
            });
        }
    });
};