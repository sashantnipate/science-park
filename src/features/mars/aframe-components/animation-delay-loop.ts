export const registerAnimationDelayLoop = (AFRAME: any, THREE: any) => {
    if (AFRAME.components['animation-delay-loop']) return;

    AFRAME.registerComponent('animation-delay-loop', {
        schema: {
            delay: { type: 'number', default: 60000 }
        },
        init: function (this: any) {
            this.el.addEventListener('animation-finished', () => {
                setTimeout(() => {
                    const mixerComponent = this.el.components['animation-mixer'] as any;
                    if (mixerComponent && mixerComponent.activeActions) {
                        mixerComponent.activeActions.forEach((action: any) => {
                            action.reset();
                            action.play();
                        });
                    }
                }, this.data.delay);
            });
        }
    });
};
