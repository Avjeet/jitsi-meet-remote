/**
 * The name of the message that will be sent through the datachannel for remote pointer communication.
 */
export const REMOTE_POINTER_MESSAGE_NAME = 'remote-pointer';

/**
 * Remote pointer events.
 */
export const REMOTE_POINTER_EVENTS = {
    pointerMove: 'pointer-move',
    pointerShow: 'pointer-show',
    pointerHide: 'pointer-hide',
    pointerClick: 'pointer-click',
    start: 'start',
    stop: 'stop'
};

/**
 * Remote pointer button states for the UI.
 */
export const REMOTE_POINTER_BUTTON_STATES = {
    NOT_AVAILABLE: 0,
    AVAILABLE: 1,
    ACTIVE: 2
};
