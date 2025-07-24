/**
 * The type of (redux) action which sets the remote pointer active state.
 *
 * {
 *     type: SET_REMOTE_POINTER_ACTIVE,
 *     active: boolean
 * }
 */
export const SET_REMOTE_POINTER_ACTIVE = 'SET_REMOTE_POINTER_ACTIVE';

/**
 * The type of (redux) action which sets the controlled participant for remote pointer.
 *
 * {
 *     type: SET_REMOTE_POINTER_CONTROLLED,
 *     controlled: string
 * }
 */
export const SET_REMOTE_POINTER_CONTROLLED = 'SET_REMOTE_POINTER_CONTROLLED';

/**
 * The type of (redux) action which sets the pointer visibility.
 *
 * {
 *     type: SET_POINTER_VISIBLE,
 *     visible: boolean,
 *     x: number,
 *     y: number
 * }
 */
export const SET_POINTER_VISIBLE = 'SET_POINTER_VISIBLE';

/**
 * The type of (redux) action which starts remote pointer control.
 *
 * {
 *     type: REMOTE_POINTER_START,
 *     participantId: string
 * }
 */
export const REMOTE_POINTER_START = 'REMOTE_POINTER_START';

/**
 * The type of (redux) action which stops remote pointer control.
 *
 * {
 *     type: REMOTE_POINTER_STOP
 * }
 */
export const REMOTE_POINTER_STOP = 'REMOTE_POINTER_STOP';
